package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundStarter;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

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

    assertThatThrownBy(() -> room.withPlayerRemovedBy(new Nickname("Anna"), new Nickname("Anna")))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du kannst dich nicht selbst entfernen.");
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotMoveAnotherPlayer() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE);

    assertThatThrownBy(
            () -> room.withPlayerMovedBy(new Nickname("Ben"), new Nickname("Anna"), Team.BLUE))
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

    Room afterwards = room.leftBy(new Nickname("Anna")).withPlayerBack(new Nickname("Cleo"));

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

    assertThatThrownBy(() -> inBreak.leftBy(BEN))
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

    Room withoutBen = inBreak.withPlayerRemovedBy(ANNA, BEN);

    assertThat(withoutBen.match().turnOrder().order().get(Team.BLUE)).containsExactly(CLEO);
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
            .withPlayerRemovedBy(ANNA, CLEO)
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
            .withPlayerRemovedBy(ANNA, DORA)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(frontOf(fourthRound, Team.BLUE)).isEqualTo(BEN);
  }

  @Test
  void aPlayerRemovedDuringTheRoundBreakIsNoLongerListedAsReady() {
    Room benReady =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    Room withoutBen = benReady.withPlayerRemovedBy(ANNA, BEN);

    assertThat(withoutBen.match().ready()).isEmpty();
  }

  @Test
  void aVisitorWhoJoinsWhileTheResultIsShownIsNotAddedToTheOrderOfTheFinishedEvening() {
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();

    Room withDora = result.joinedBy(DORA, Team.BLUE);

    assertThat(withDora.match().turnOrder().order()).isEqualTo(result.match().turnOrder().order());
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
