package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundStarter;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class RoomTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CLEO = new Nickname("Cleo");
  private static final Nickname DORA = new Nickname("Dora");

  @Test
  void whoeverOpensARoomIsItsPlayerInTheChosenTeamAndItsAdmin() {
    Room room = Room.openedBy("ABCDE", new Nickname("Marc"), Team.BLUE);

    assertThat(room.players())
        .containsExactly(new Player(new Nickname("Marc"), Team.BLUE, true, true));
  }

  @Test
  void seatsATwelfthPlayer() {
    Room room = Room.openedBy("ABCDE", new Nickname("Spieler 1"), Team.RED);
    for (int number = 2; number <= 11; number++) {
      room = room.joinedBy(new Nickname("Spieler " + number), Team.RED);
    }

    assertThat(room.joinedBy(new Nickname("Spieler 12"), Team.BLUE).players()).hasSize(12);
  }

  @Test
  void marksOnlyThePlayerWhoLostTheConnectionAsNotConnected() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE);

    Room withBenAway = room.withPlayerAway(new Nickname("Ben"), Instant.EPOCH);

    assertThat(withBenAway.players())
        .containsExactly(
            new Player(new Nickname("Anna"), Team.RED, true, true),
            new Player(new Nickname("Ben"), Team.BLUE, false, false));
  }

  @Test
  void aPlayerWhoIsMovedToTheOtherTeamWhileAwayStaysNotConnected() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .withPlayerAway(new Nickname("Anna"), Instant.EPOCH);

    Room withAnnaInBlue = room.withPlayerInTeam(new Nickname("Anna"), Team.BLUE);

    assertThat(withAnnaInBlue.players())
        .containsExactly(new Player(new Nickname("Anna"), Team.BLUE, true, false));
  }

  @Test
  void theRoomAdminCannotRemoveThemselves() {
    Room room = Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED);

    assertThatThrownBy(() ->
            room.withPlayerRemovedBy(
                new Nickname("Anna"),
                new Nickname("Anna"),
                Instant.EPOCH,
                BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du kannst dich nicht selbst entfernen.");
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotMoveAnotherPlayer() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE);

    assertThatThrownBy(() ->
            room.withPlayerMovedBy(
                new Nickname("Ben"), new Nickname("Anna"), Team.BLUE, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void whenTheRoomAdminLeavesWhileNobodyElseIsConnectedThePlayerWhoReturnsFirstGetsTheRole() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .joinedBy(new Nickname("Cleo"), Team.BLUE)
            .withPlayerAway(new Nickname("Ben"), Instant.EPOCH)
            .withPlayerAway(new Nickname("Cleo"), Instant.EPOCH);

    Room afterwards =
        room.leftBy(new Nickname("Anna"), Instant.EPOCH).withPlayerBack(new Nickname("Cleo"));

    assertThat(afterwards.players())
        .containsExactly(
            new Player(new Nickname("Ben"), Team.BLUE, false, false),
            new Player(new Nickname("Cleo"), Team.BLUE, true, true));
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotRemoveAPlaylistEntry() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .withPlaylistEntryAddedBy(new Nickname("Anna"), "testRound", Map.of("points", 10));

    assertThatThrownBy(() -> room.withPlaylistEntryRemovedBy(new Nickname("Ben"), 0))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotMoveAPlaylistEntry() {
    var anna = new Nickname("Anna");
    Room room =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 10))
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 20));

    assertThatThrownBy(() -> room.withPlaylistEntryMovedBy(new Nickname("Ben"), 1, 0))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void removingAPlaylistEntryThatDoesNotExistIsRejected() {
    var anna = new Nickname("Anna");
    Room room =
        Room.openedBy("ABCDE", anna, Team.RED)
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 10));

    assertThatThrownBy(() -> room.withPlaylistEntryRemovedBy(anna, 1))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diesen Eintrag gibt es nicht.");
  }

  @Test
  void movingAPlaylistEntryBeyondThePlaylistIsRejected() {
    var anna = new Nickname("Anna");
    Room room =
        Room.openedBy("ABCDE", anna, Team.RED)
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 10))
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 20));

    assertThatThrownBy(() -> room.withPlaylistEntryMovedBy(anna, 0, 2))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diesen Eintrag gibt es nicht.");
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotSetAMultiplier() {
    var anna = new Nickname("Anna");
    Room room =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "testRound", Map.of("points", 10));

    assertThatThrownBy(() -> room.withMultiplierSetBy(new Nickname("Ben"), 0, 3))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void settingTheMultiplierOfAPlaylistEntryThatDoesNotExistIsRejected() {
    var anna = new Nickname("Anna");
    Room room = Room.openedBy("ABCDE", anna, Team.RED);

    assertThatThrownBy(() -> room.withMultiplierSetBy(anna, 0, 3))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diesen Eintrag gibt es nicht.");
  }

  @Test
  void anEveningThatHasStartedCannotBeStartedAgain() {
    var anna = new Nickname("Anna");
    Room started =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 10))
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start);

    assertThatThrownBy(() -> started.startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Abend läuft schon.");
  }

  @Test
  void whenARoundOtherThanTheLastEndsTheRoundBreakFollowsAndThePointsStay() {
    var anna = new Nickname("Anna");
    var ben = new Nickname("Ben");
    Room started =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(ben, Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 20))
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start);

    Room afterFirstRound = started.withRoundActionBy(ben, RoundAction.BUZZ).room();

    assertThat(afterFirstRound.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterFirstRound.match().roundIndex()).isZero();
    assertThat(afterFirstRound.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  @Test
  void pointsOfARoundCountTimesTheMultiplierOfItsEntry() {
    var anna = new Nickname("Anna");
    var ben = new Nickname("Ben");
    Room started =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(ben, Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 10))
            .withMultiplierSetBy(anna, 0, 3)
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start);

    Room afterRound = started.withRoundActionBy(ben, RoundAction.BUZZ).room();

    assertThat(afterRound.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 30));
  }

  @Test
  void aReadyDeclarationWhileAnotherConnectedPlayerIsNotReadyKeepsTheRoundBreak() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room afterAnna = inBreak.withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterAnna.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterAnna.match().ready()).containsExactly(ANNA);
  }

  @Test
  void whenTheLastConnectedPlayerDeclaresReadyTheNextRoundBegins() {
    Room allButCleoReady =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterCleo =
        allButCleoReady.withReadyDeclaredBy(CLEO, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterCleo.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(afterCleo.match().roundIndex()).isEqualTo(1);
    assertThat(afterCleo.match().ready()).isEmpty();
  }

  @Test
  void whenTheRoomAdminStartsTheNextRoundBeforeEveryoneIsReadyItBeginsAtOnce() {
    Room onlyBenReady =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    Room started =
        onlyBenReady.withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(started.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(started.match().roundIndex()).isEqualTo(1);
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotStartTheNextRound() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(
            () -> inBreak.withNextRoundStartedBy(BEN, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void theNextRoundCannotBeStartedWhileARoundIsRunning() {
    Room inRound =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThatThrownBy(
            () -> inRound.withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade ist keine Rundenpause.");
  }

  @Test
  void aReadyDeclarationWhileARoundIsRunningIsRejected() {
    Room inRound =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThatThrownBy(
            () -> inRound.withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade ist keine Rundenpause.");
  }

  @Test
  void whenEveryConnectedPlayerIsReadyTheNextRoundBeginsWithoutWaitingForAPlayerWhoIsAway() {
    Room withCleoAway =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue().withPlayerAway(CLEO, Instant.EPOCH);

    Room afterwards =
        withCleoAway
            .withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(afterwards.match().roundIndex()).isEqualTo(1);
  }

  @Test
  void
      whenARoundCountingThreeTimesAwardsFortyPointsToATeamAtFiftyThatTeamStandsAtOneHundredSeventy() {
    Room secondRoundWithBlueAtFifty =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 50))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 40))
            .withMultiplierSetBy(ANNA, 1, 3)
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(secondRoundWithBlueAtFifty.match().scores().get(Team.BLUE)).isEqualTo(50);

    Room afterwards = secondRoundWithBlueAtFifty.withRoundActionBy(BEN, RoundAction.BUZZ).room();

    assertThat(afterwards.match().scores().get(Team.BLUE)).isEqualTo(170);
  }

  @Test
  void pointsOfRoundsOfTwoDifferentRoundTypesCountIntoTheSameScore() {
    RoundStarter eitherRoundType =
        (entry, start) ->
            entry.roundType().equals("buzzForPoints")
                ? BuzzForPointsRound.start(entry, start)
                : TimeUpForPointsRound.start(entry, start);
    Room secondRound =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 25))
            .startedBy(ANNA, Instant.EPOCH, 7, eitherRoundType)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, eitherRoundType);

    Room afterwards =
        secondRound
            .withRoundTimeUpIfDue(Instant.EPOCH.plus(TimeUpForPointsRound.TIME_LIMIT))
            .room();

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.RESULT);
    assertThat(afterwards.match().scores()).isEqualTo(Map.of(Team.RED, 35, Team.BLUE, 0));
  }

  @Test
  void inThreeRoundsEachOfThreeConnectedPlayersOfATeamIsBroughtToTheFrontExactlyOnce() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .joinedBy(DORA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);
    var fronts = new ArrayList<Nickname>();

    for (int round = 1; round <= 3; round++) {
      fronts.add(frontOf(room, Team.BLUE));
      room = room.withRoundActionBy(ANNA, RoundAction.BUZZ).room();
      if (room.phase() == RoomPhase.ROUND_BREAK) {
        room = room.withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
      }
    }

    assertThat(fronts).containsExactlyInAnyOrder(BEN, CLEO, DORA);
  }

  @Test
  void whenThePlayerWhoseTurnItWouldBeIsAwayTheNextConnectedPlayerOfThatTeamIsBroughtToTheFront() {
    Room breakWithCleoAway =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .joinedBy(DORA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withPlayerAway(CLEO, Instant.EPOCH);
    assertThat(frontOf(breakWithCleoAway, Team.BLUE)).isEqualTo(BEN);

    Room secondRound =
        breakWithCleoAway.withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(frontOf(secondRound, Team.BLUE)).isEqualTo(DORA);
  }

  @Test
  void whenTheFirstPlayerOfATeamIsAwayAtTheStartTheNextConnectedPlayerIsInFrontOfTheFirstRound() {
    Room withBenAway =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlayerAway(BEN, Instant.EPOCH);

    Room started = withBenAway.startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);

    assertThat(frontOf(started, Team.BLUE)).isEqualTo(CLEO);
  }

  @Test
  void aPlayerWhoJoinedDuringARoundIsARegularPlayerAtTheEndOfTheOrderOfTheTeamFromTheNextRound() {
    Room cleoJoinedDuringTheFirstRound =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(DORA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .joinedBy(CLEO, Team.BLUE);

    Room secondRound =
        cleoJoinedDuringTheFirstRound
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(secondRound.match().turnOrder().order().get(Team.BLUE))
        .containsExactly(BEN, DORA, CLEO);
    assertThat(lineUpOf(secondRound, Team.BLUE)).containsExactly(DORA, CLEO, BEN);
  }

  @Test
  void aPlayerWhoJoinsDuringARoundCannotActInThatRound() {
    Room cleoJoinedDuringTheRound =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .joinedBy(CLEO, Team.BLUE);

    assertThat(cleoJoinedDuringTheRound.allows(CLEO, RoundAction.BUZZ)).isFalse();
    assertThatThrownBy(() -> cleoJoinedDuringTheRound.withRoundActionBy(CLEO, RoundAction.BUZZ))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void aPlayerWhoTriesToChangeTeamDuringTheEveningIsRejected() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.withOwnTeamChangedBy(BEN, Team.RED))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Während des Abends kannst du das Team nicht selbst wechseln.");
  }

  @Test
  void aPlayerCannotLeaveTheRoomDuringTheEvening() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.leftBy(BEN, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Während des Abends lässt sich der Raum nicht verlassen.");
  }

  @Test
  void
      whenTheRoomAdminPreparesANewEveningFromTheResultEveryoneIsBackInTheLobbyWithTeamsAndPlaylistUnchanged() {
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();
    assertThat(result.phase()).isEqualTo(RoomPhase.RESULT);

    Room lobby = result.withNewEveningPreparedBy(ANNA);

    assertThat(lobby.phase()).isEqualTo(RoomPhase.LOBBY);
    assertThat(lobby.code()).isEqualTo(result.code());
    assertThat(lobby.players()).isEqualTo(result.players());
    assertThat(lobby.playlist()).isEqualTo(result.playlist());
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotPrepareANewEvening() {
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> result.withNewEveningPreparedBy(BEN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void aNewEveningCannotBePreparedBeforeTheResultIsShown() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.withNewEveningPreparedBy(ANNA))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Ein neuer Abend lässt sich erst nach dem Ergebnis vorbereiten.");
  }

  @Test
  void aPlayerWhoClosesTheGameDuringTheEveningKeepsTeamAndPlaceInTheOrder() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room withBenAway = inBreak.withPlayerAway(BEN, Instant.EPOCH);

    assertThat(withBenAway.teamOf(BEN)).contains(Team.BLUE);
    assertThat(withBenAway.match().turnOrder().order())
        .isEqualTo(inBreak.match().turnOrder().order());
    assertThat(withBenAway.match().turnOrder().order().get(Team.BLUE)).containsExactly(BEN, CLEO);
  }

  @Test
  void aPlayerWhoDeclaresReadyTwiceIsListedAsReadyOnce() {
    Room annaReady =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterwards = annaReady.withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterwards.match().ready()).containsExactly(ANNA);
  }

  @Test
  void aPlayerRemovedDuringTheEveningNoLongerStandsInTheOrderOfTheTeam() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room withoutBen =
        inBreak.withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(withoutBen.match().turnOrder().order().get(Team.BLUE)).containsExactly(CLEO);
  }

  @Test
  void aNewcomerUnderTheNameOfAPlayerRemovedDuringTheRoundCannotActInThatRoundButInTheNext() {
    Room round =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);

    Room newBenJoined =
        round
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .joinedBy(BEN, Team.RED);
    Room nextRound =
        newBenJoined
            .withRoundActionBy(CLEO, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(newBenJoined.allows(BEN, RoundAction.BUZZ)).isFalse();
    assertThat(nextRound.allows(BEN, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void theRoundBreakDoesNotEndByItselfOnceNobodyIsConnected() {
    Room nobodyConnected =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withPlayerAway(ANNA, Instant.EPOCH)
            .withPlayerAway(BEN, Instant.EPOCH)
            .withPlayerAway(CLEO, Instant.EPOCH);

    Room afterwards =
        nobodyConnected.withNextRoundIfEveryConnectedPlayerIsReady(
            Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void aRoundTypeIsHandedOnlyThePlayersConnectedAtTheStartOfTheRound() {
    Room withCleoAway =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .joinedBy(DORA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlayerAway(CLEO, Instant.EPOCH);

    Room started = withCleoAway.startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);

    assertThat(lineUpOf(started, Team.BLUE)).containsExactly(BEN, DORA);
    assertThat(started.match().turnOrder().order().get(Team.BLUE)).containsExactly(BEN, CLEO, DORA);
  }

  @Test
  void whenThePlayerInFrontIsRemovedTheTurnGoesToThePlayerAfterThemInTheOrder() {
    Room secondRoundWithCleoInFront =
        roundsOfAnnaInRedAndBenCleoAndDoraInBlue(3)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(frontOf(secondRoundWithCleoInFront, Team.BLUE)).isEqualTo(CLEO);

    Room thirdRound =
        secondRoundWithCleoInFront
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withPlayerRemovedBy(ANNA, CLEO, Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(frontOf(thirdRound, Team.BLUE)).isEqualTo(DORA);
  }

  @Test
  void whenThePlayerInFrontWhoIsLastInTheOrderIsRemovedTheTurnGoesBackToTheFirst() {
    Room thirdRoundWithDoraInFront =
        roundsOfAnnaInRedAndBenCleoAndDoraInBlue(4)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(frontOf(thirdRoundWithDoraInFront, Team.BLUE)).isEqualTo(DORA);

    Room fourthRound =
        thirdRoundWithDoraInFront
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withPlayerRemovedBy(ANNA, DORA, Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(frontOf(fourthRound, Team.BLUE)).isEqualTo(BEN);
  }

  @Test
  void aPlayerRemovedDuringTheRoundBreakIsNoLongerListedAsReady() {
    Room benReady =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    Room withoutBen =
        benReady.withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(withoutBen.match().ready()).isEmpty();
  }

  @Test
  void aVisitorWhoJoinsWhileTheResultIsShownIsNotAddedToTheOrderOfTheFinishedEvening() {
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();

    Room withDora = result.joinedBy(DORA, Team.BLUE);

    assertThat(withDora.match().turnOrder().order()).isEqualTo(result.match().turnOrder().order());
  }

  @Test
  void whileTheEveningIsPausedNoPlayerIsAllowedAnAction() {
    Room paused =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .pausedBy(ANNA, Instant.EPOCH);

    assertThat(paused.allows(BEN, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotPauseTheEvening() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.pausedBy(BEN, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void theLobbyCannotBePaused() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED);

    assertThatThrownBy(() -> lobby.pausedBy(ANNA, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade läuft kein Abend.");
  }

  @Test
  void anEveningThatIsPausedCannotBePausedAgain() {
    Room paused = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue().pausedBy(ANNA, Instant.EPOCH);

    assertThatThrownBy(() -> paused.pausedBy(ANNA, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Spiel ist schon angehalten.");
  }

  @Test
  void anEveningThatIsNotPausedCannotBeResumed() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Spiel ist nicht angehalten.");
  }

  @Test
  void aReadyDeclarationWhileTheEveningIsPausedIsRejected() {
    Room paused = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue().pausedBy(ANNA, Instant.EPOCH);

    assertThatThrownBy(
            () -> paused.withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Spiel ist angehalten.");
  }

  @Test
  void theNextRoundCannotBeStartedWhileTheEveningIsPaused() {
    Room paused = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue().pausedBy(ANNA, Instant.EPOCH);

    assertThatThrownBy(
            () -> paused.withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Spiel ist angehalten.");
  }

  @Test
  void
      whenTheLastConnectedPlayerOfATeamDisconnectsInTheRoundBreakTheNextRoundDoesNotBeginAlthoughEveryoneElseIsReady() {
    Room annaReady =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ)
            .room()
            .withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterwards =
        annaReady
            .withPlayerAway(BEN, Instant.EPOCH)
            .withNextRoundIfEveryConnectedPlayerIsReady(Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterwards.isPaused()).isTrue();
  }

  @Test
  void afterResumingWithoutATeamTheGamePausesAgainOnceThatTeamWasBackAndIsMissingAgain() {
    Room resumedWithoutBlue =
        roundOfAnnaInRedAndBenInBlue()
            .withPlayerAway(BEN, Instant.EPOCH)
            .resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .room();

    Room afterwards = resumedWithoutBlue.withPlayerBack(BEN).withPlayerAway(BEN, Instant.EPOCH);

    assertThat(afterwards.isPaused()).isTrue();
  }

  @Test
  void afterResumingWithoutATeamTheGamePausesAgainOnceAPlayerJoinedThatTeamAndIsMissingAgain() {
    Room resumedWithoutBlue =
        roundOfAnnaInRedAndBenInBlue()
            .withPlayerAway(BEN, Instant.EPOCH)
            .resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .room();

    Room afterwards =
        resumedWithoutBlue.joinedBy(CLEO, Team.BLUE).withPlayerAway(CLEO, Instant.EPOCH);

    assertThat(afterwards.isPaused()).isTrue();
  }

  @Test
  void afterResumingWithoutATeamTheGameDoesNotPauseForThatTeamInTheNextRoundEither() {
    Room nextRoundWithoutBlue =
        roundOfAnnaInRedAndBenInBlue()
            .joinedBy(CLEO, Team.RED)
            .withPlayerAway(BEN, Instant.EPOCH)
            .resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterwards = nextRoundWithoutBlue.withPlayerAway(CLEO, Instant.EPOCH);

    assertThat(afterwards.isPaused()).isFalse();
  }

  @Test
  void theTimeThatAPauseAddedToARoundDoesNotCarryOverToTheTimeLimitOfTheNextRound() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Instant later = start.plusSeconds(600);
    Room firstRoundPausedForAMinute =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
            .startedBy(ANNA, start, 7, TimeUpForPointsRound::start)
            .pausedBy(ANNA, start)
            .resumedBy(ANNA, start.plusSeconds(60), TimeUpForPointsRound::start)
            .room();

    Room secondRound =
        firstRoundPausedForAMinute
            .withRoundTimeUpIfDue(start.plusSeconds(70))
            .room()
            .withNextRoundStartedBy(ANNA, later, TimeUpForPointsRound::start);

    assertThat(secondRound.roundDeadline()).contains(later.plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void noRoundCanBeSkippedDuringTheRoundBreak() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    assertThatThrownBy(() -> inBreak.withRoundSkippedBy(ANNA))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade läuft keine Runde.");
  }

  @ParameterizedTest
  @ValueSource(ints = {0, 99_999})
  void theRoomAdminCanSetTheScoreOfATeamToTheLimitsOfTheAllowedRange(int points) {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room afterwards = inBreak.withScoreSetBy(ANNA, Team.BLUE, points).room();

    assertThat(afterwards.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, points));
  }

  @Test
  void theScoreCannotBeSetInTheLobby() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED);

    assertThatThrownBy(() -> lobby.withScoreSetBy(ANNA, Team.RED, 10))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade läuft kein Abend.");
  }

  @Test
  void whenTheRoomAdminSkipsTheLastRoundWhileTheEveningIsPausedTheResultIsNotPaused() {
    Room lastRoundPaused =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .pausedBy(ANNA, Instant.EPOCH);

    Room result = lastRoundPaused.withRoundSkippedBy(ANNA);

    assertThat(result.phase()).isEqualTo(RoomPhase.RESULT);
    assertThat(result.isPaused()).isFalse();
  }

  @Test
  void
      aPlayerMovedByTheRoomAdminInTheRoundBreakBelongsToTheOtherTeamFromTheNextRoundAtTheEndOfItsOrder() {
    Room inBreak =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .joinedBy(DORA, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room();

    Room nextRound =
        inBreak
            .withPlayerMovedBy(ANNA, BEN, Team.RED, Instant.EPOCH)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(nextRound.teamOf(BEN)).contains(Team.RED);
    assertThat(nextRound.match().turnOrder().order())
        .isEqualTo(Map.of(Team.RED, List.of(ANNA, DORA, BEN), Team.BLUE, List.of(CLEO)));
    assertThat(lineUpOf(nextRound, Team.RED)).contains(BEN);
    assertThat(lineUpOf(nextRound, Team.BLUE)).containsExactly(CLEO);
  }

  @Test
  void
      whenTheRoomAdminRemovesThePlayerAtTurnTheRoundGoesOnAsItsTypeProvidesForATimeLimitThatRanOut() {
    Room roundWithBenAtTurn = turnRoundOfAnnaInRedAndBenAndCleoInBlue();

    Room afterwards =
        roundWithBenAtTurn
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterwards.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void
      whenTheRoomAdminRemovesTheLastParticipantWhoCouldStillActTheRoundGoesOnAsAfterATimeLimitThatRanOut() {
    Room roundOfBenAndCleo =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlayerAway(ANNA, Instant.EPOCH)
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withPlayerBack(ANNA)
            .joinedBy(DORA, Team.BLUE);

    Room withoutCleo =
        roundOfBenAndCleo
            .withPlayerRemovedBy(ANNA, CLEO, Instant.EPOCH, BuzzForPointsRound::start)
            .room();
    Room withoutBenToo =
        withoutCleo.withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(withoutCleo.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(withoutBenToo.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void whenTheRoomAdminRemovesAPlayerWhoIsNotAtTurnTheRoundGoesOnForThePlayerAtTurn() {
    Room roundWithBenAtTurn = turnRoundOfAnnaInRedAndBenAndCleoInBlue();

    Room afterwards =
        roundWithBenAtTurn
            .withPlayerRemovedBy(ANNA, CLEO, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(afterwards.allows(BEN, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void removingThePlayerAtTurnWhileTheEveningIsPausedDoesNotAdvanceThePausedRound() {
    Room pausedWithBenAtTurn =
        turnRoundOfAnnaInRedAndBenAndCleoInBlue().pausedBy(ANNA, Instant.EPOCH);

    Room afterwards =
        pausedWithBenAtTurn
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(afterwards.isPaused()).isTrue();
  }

  @Test
  void
      whenTheRoomAdminResumesAfterRemovingThePlayerAtTurnDuringThePauseTheRoundGoesOnAsAfterATimeLimitThatRanOut() {
    Room pausedWithoutBen =
        turnRoundOfAnnaInRedAndBenAndCleoInBlue()
            .pausedBy(ANNA, Instant.EPOCH)
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    Room afterwards =
        pausedWithoutBen.resumedBy(ANNA, Instant.EPOCH, TurnForPointsRound::start).room();

    assertThat(afterwards.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterwards.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void aRoundSkippedAfterThePlayerAtTurnWasRemovedDuringThePauseLeavesNoTurnToEndOnResuming() {
    Room pausedWithoutBen =
        turnRoundOfAnnaInRedAndBenAndCleoInBlue()
            .pausedBy(ANNA, Instant.EPOCH)
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    Room skipped = pausedWithoutBen.withRoundSkippedBy(ANNA);

    assertThat(skipped.match().pauses().turnEndsOnResume()).isFalse();
  }

  @Test
  void thePlayerAtTurnWhoIsRemovedWhileTheEveningIsPausedNoLongerStandsInTheOrderOfTheTeam() {
    Room pausedWithBenAtTurn =
        turnRoundOfAnnaInRedAndBenAndCleoInBlue().pausedBy(ANNA, Instant.EPOCH);

    Room afterwards =
        pausedWithBenAtTurn
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();

    assertThat(afterwards.match().turnOrder().order().get(Team.BLUE)).containsExactly(CLEO);
  }

  @Test
  void whenTheRoomAdminRemovesTheLastConnectedPlayerOfATeamTheGamePausesByItself() {
    Room round = roundOfAnnaInRedAndBenInBlue();

    Room afterwards =
        round.withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(afterwards.isPaused()).isTrue();
    assertThat(afterwards.missingTeams()).containsExactly(Team.BLUE);
  }

  @Test
  void
      removingThePlayerAtTurnWhoIsTheLastConnectedOfHisTeamPausesTheRoundWhichEndsOnlyOnResuming() {
    Room roundWithBenAtTurn =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "turnForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "turnForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, TurnForPointsRound::start);

    Room withoutBen =
        roundWithBenAtTurn
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, TurnForPointsRound::start)
            .room();
    Room resumed = withoutBen.resumedBy(ANNA, Instant.EPOCH, TurnForPointsRound::start).room();

    assertThat(withoutBen.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(withoutBen.isPaused()).isTrue();
    assertThat(resumed.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void whenTheRoomAdminMovesTheLastConnectedPlayerOfATeamInTheRoundBreakTheGamePausesByItself() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue().withPlayerAway(CLEO, Instant.EPOCH);

    Room afterwards = inBreak.withPlayerMovedBy(ANNA, BEN, Team.RED, Instant.EPOCH);

    assertThat(afterwards.isPaused()).isTrue();
    assertThat(afterwards.missingTeams()).containsExactly(Team.BLUE);
  }

  @Test
  void afterResumingWithoutATeamTheGamePausesAgainOnceAPlayerMovedIntoThatTeamIsMissingAgain() {
    Room resumedWithoutBlue =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(DORA, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withPlayerAway(BEN, Instant.EPOCH)
            .resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .room();

    Room afterwards =
        resumedWithoutBlue
            .withPlayerMovedBy(ANNA, DORA, Team.BLUE, Instant.EPOCH)
            .withPlayerAway(DORA, Instant.EPOCH);

    assertThat(afterwards.isPaused()).isTrue();
  }

  @Test
  void
      whenTheRoomAdminResumesTheRoundBreakWithoutTheMissingTeamAndEveryConnectedPlayerIsReadyTheNextRoundBegins() {
    Room pausedWhileAnnaIsReady =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ)
            .room()
            .withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withPlayerAway(BEN, Instant.EPOCH);
    assertThat(pausedWhileAnnaIsReady.isPaused()).isTrue();

    Room resumed =
        pausedWhileAnnaIsReady.resumedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(resumed.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(resumed.match().roundIndex()).isEqualTo(1);
  }

  @Test
  void afterARestartARunningEveningIsPausedSinceTheServerStopped() {
    Instant stopped = Instant.EPOCH.plusSeconds(8);

    Room restarted =
        roundOfAnnaInRedAndBenInBlue().restartedAt(stopped, stopped.plus(Duration.ofMinutes(5)));

    assertThat(restarted.isPaused()).isTrue();
    assertThat(restarted.match().pauses().pausedSince()).isEqualTo(stopped);
  }

  @Test
  void anEveningPausedBeforeARestartStaysPausedSinceItWasPaused() {
    Instant pausedAt = Instant.EPOCH.plusSeconds(3);
    Instant stopped = Instant.EPOCH.plusSeconds(8);

    Room restarted =
        roundOfAnnaInRedAndBenInBlue()
            .pausedBy(ANNA, pausedAt)
            .restartedAt(stopped, stopped.plus(Duration.ofMinutes(5)));

    assertThat(restarted.match().pauses().pausedSince()).isEqualTo(pausedAt);
  }

  @Test
  void afterARestartNoPlayerIsConnectedUntilTheirBrowserReturns() {
    Instant stopped = Instant.EPOCH.plusSeconds(8);

    Room restarted =
        roundOfAnnaInRedAndBenInBlue().restartedAt(stopped, stopped.plus(Duration.ofMinutes(5)));

    assertThat(restarted.players()).noneMatch(Player::connected);
  }

  @Test
  void theRoleRoomAdminPassesOnTwoMinutesAfterTheRestartAtTheEarliest() {
    Instant stopped = Instant.EPOCH.plusSeconds(8);
    Instant restart = stopped.plus(Duration.ofMinutes(5));

    Room restarted = roundOfAnnaInRedAndBenInBlue().restartedAt(stopped, restart);

    assertThat(restarted.adminHandoverAt()).isEqualTo(restart.plus(Duration.ofMinutes(2)));
  }

  @Test
  void aRoomIsAbandonedOnceNoPlayerWasConnectedFor24Hours() {
    Instant annaLeft = Instant.EPOCH.plusSeconds(8);

    Room empty = Room.openedBy("ABCDE", ANNA, Team.RED).withPlayerAway(ANNA, annaLeft);

    assertThat(empty.isAbandonedAt(annaLeft.plus(Duration.ofHours(24)).minusMillis(1))).isFalse();
    assertThat(empty.isAbandonedAt(annaLeft.plus(Duration.ofHours(24)))).isTrue();
  }

  @Test
  void aPlayerWhoReturnsKeepsTheRoomFromBeingAbandoned() {
    Instant annaLeft = Instant.EPOCH.plusSeconds(8);

    Room returned =
        Room.openedBy("ABCDE", ANNA, Team.RED).withPlayerAway(ANNA, annaLeft).withPlayerBack(ANNA);

    assertThat(returned.isAbandonedAt(annaLeft.plus(Duration.ofHours(24)))).isFalse();
  }

  @Test
  void aRoomLeftByItsLastPlayerIsAbandoned24HoursLater() {
    Instant annaLeft = Instant.EPOCH.plusSeconds(8);

    Room empty = Room.openedBy("ABCDE", ANNA, Team.RED).leftBy(ANNA, annaLeft);

    assertThat(empty.isAbandonedAt(annaLeft.plus(Duration.ofHours(24)))).isTrue();
  }

  @Test
  void aRoomWhosePlayersWereConnectedWhenTheServerStoppedIsAbandoned24HoursAfterTheStop() {
    Instant stopped = Instant.EPOCH.plusSeconds(8);

    Room restarted =
        roundOfAnnaInRedAndBenInBlue().restartedAt(stopped, stopped.plus(Duration.ofMinutes(5)));

    assertThat(restarted.isAbandonedAt(stopped.plus(Duration.ofHours(24)))).isTrue();
  }

  @Test
  void theRoleRoomAdminOfAnAdminAwayBeforeTheRestartPassesOnWithTheTimeThatWasLeftAtTheStop() {
    Instant annaLeft = Instant.EPOCH.plusSeconds(8);
    Instant stopped = annaLeft.plusSeconds(30);
    Instant restart = stopped.plus(Duration.ofMinutes(5));

    Room restarted =
        roundOfAnnaInRedAndBenInBlue().withPlayerAway(ANNA, annaLeft).restartedAt(stopped, restart);

    assertThat(restarted.adminHandoverAt()).isEqualTo(restart.plusSeconds(90));
  }

  private static Room turnRoundOfAnnaInRedAndBenAndCleoInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .joinedBy(CLEO, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "turnForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "turnForPoints", Map.of("points", 10))
        .startedBy(ANNA, Instant.EPOCH, 7, TurnForPointsRound::start);
  }

  private static Room roundOfAnnaInRedAndBenInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);
  }

  private static Room roundsOfAnnaInRedAndBenCleoAndDoraInBlue(int rounds) {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .joinedBy(DORA, Team.BLUE);
    for (int round = 0; round < rounds; round++) {
      room = room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10));
    }
    return room.startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);
  }

  private static Room resultOfAnnaInRedAndBenAndCleoInBlue() {
    return inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
        .withRoundActionBy(BEN, RoundAction.BUZZ)
        .room();
  }

  private static Room inRoundBreakOfAnnaInRedAndBenAndCleoInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .joinedBy(CLEO, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withRoundActionBy(BEN, RoundAction.BUZZ)
        .room();
  }

  private static Nickname frontOf(Room room, Team team) {
    return lineUpOf(room, team).getFirst();
  }

  private static List<Nickname> lineUpOf(Room room, Team team) {
    return ((BuzzForPointsRound.State) room.match().round().state()).teams().get(team);
  }
}
