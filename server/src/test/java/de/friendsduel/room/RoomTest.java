package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.SettingsValidator;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class RoomTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CLEO = new Nickname("Cleo");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Avatar ROUND_AFRO_WITH_BEARD =
      new Avatar(
          AvatarBuild.ROUND,
          AvatarSkin.DEEP,
          AvatarHair.AFRO,
          AvatarHairColour.PINK,
          AvatarTop.JACKET,
          AvatarColour.BLUE,
          List.of(AvatarExtra.BEARD));
  private static final UUID ACCOUNT_OF_ANNA =
      UUID.fromString("00000000-0000-0000-0000-00000000000a");
  private static final UUID ACCOUNT_OF_BEN =
      UUID.fromString("00000000-0000-0000-0000-00000000000b");
  private static final SettingsValidator ACCEPT_ANY_SETTINGS = (roundType, settings) -> settings;

  @Test
  void whoeverOpensARoomIsItsPlayerInTheChosenTeamAndItsAdmin() {
    Room room = Room.openedBy("ABCDE", new Nickname("Marc"), Team.BLUE);

    assertThat(room.players())
        .containsExactly(new Player(new Nickname("Marc"), Team.BLUE, true, true, null));
  }

  @Test
  void aPlayerWithoutAFigureGetsTheFallbackFigureOfTheirNickname() {
    var marc = new Nickname("Marc");

    assertThat(new Player(marc, Team.BLUE, true, true, null).avatar())
        .isEqualTo(Avatar.fallbackFor(marc));
  }

  @Test
  void whoeverOpensARoomWithAFigureHasThatFigureAtTheirSeat() {
    Room room = Room.openedBy("ABCDE", new Nickname("Marc"), Team.BLUE, ROUND_AFRO_WITH_BEARD);

    assertThat(room.players()).extracting(Player::avatar).containsExactly(ROUND_AFRO_WITH_BEARD);
  }

  @Test
  void whoeverJoinsWithAFigureHasThatFigureAtTheirSeat() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE, ROUND_AFRO_WITH_BEARD);

    assertThat(room.players())
        .extracting(Player::avatar)
        .containsExactly(Avatar.fallbackFor(ANNA), ROUND_AFRO_WITH_BEARD);
  }

  @Test
  void whoeverJoinsWithAnAccountHasTheSeatLinkedToIt() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE, ROUND_AFRO_WITH_BEARD, ACCOUNT_OF_BEN);

    assertThat(room.players()).extracting(Player::account).containsExactly(null, ACCOUNT_OF_BEN);
  }

  @Test
  void theSeatOfAnAccountIsFoundByTheAccountAndAGuestSeatByNone() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE, ROUND_AFRO_WITH_BEARD, ACCOUNT_OF_BEN);

    assertThat(room.seatOf(ACCOUNT_OF_BEN)).contains(BEN);
    assertThat(room.seatOf(ACCOUNT_OF_ANNA)).isEmpty();
  }

  @Test
  void aSeatTakenOverOnAnotherDeviceKeepsNicknameTeamRoleAndAccountAndTakesTheNewFigure() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED, null, ACCOUNT_OF_ANNA)
            .joinedBy(BEN, Team.BLUE)
            .withPlayerAway(ANNA, Instant.parse("2026-11-28T20:00:00Z"));

    Room takenOver = room.withSeatTakenOverBy(ANNA, ROUND_AFRO_WITH_BEARD);

    assertThat(takenOver.players())
        .first()
        .isEqualTo(new Player(ANNA, Team.RED, true, true, ROUND_AFRO_WITH_BEARD, ACCOUNT_OF_ANNA));
    assertThat(takenOver.adminHandoverAt()).isNull();
  }

  @Test
  void aPlayerWhoChangesTeamKeepsTheirFigure() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED, ROUND_AFRO_WITH_BEARD);

    Room withAnnaInBlue = room.withOwnTeamChangedBy(ANNA, Team.BLUE);

    assertThat(withAnnaInBlue.players())
        .extracting(Player::avatar)
        .containsExactly(ROUND_AFRO_WITH_BEARD);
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
            new Player(new Nickname("Anna"), Team.RED, true, true, null),
            new Player(new Nickname("Ben"), Team.BLUE, false, false, null));
  }

  @Test
  void aPlayerWhoIsMovedToTheOtherTeamWhileAwayStaysNotConnected() {
    Room room =
        Room.openedBy("ABCDE", new Nickname("Anna"), Team.RED)
            .withPlayerAway(new Nickname("Anna"), Instant.EPOCH);

    Room withAnnaInBlue = room.withPlayerInTeam(new Nickname("Anna"), Team.BLUE);

    assertThat(withAnnaInBlue.players())
        .containsExactly(new Player(new Nickname("Anna"), Team.BLUE, true, false, null));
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
        room.leftBy(new Nickname("Anna"), Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .withPlayerBack(new Nickname("Cleo"));

    assertThat(afterwards.players())
        .containsExactly(
            new Player(new Nickname("Ben"), Team.BLUE, false, false, null),
            new Player(new Nickname("Cleo"), Team.BLUE, true, true, null));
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
  void theRoomAdminChangesTheSettingsOfOnlyTheChosenEntryInTheLobby() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10));

    Room changed =
        room.withPlaylistEntrySettingsSetBy(ANNA, 1, Map.of("points", 30), ACCEPT_ANY_SETTINGS);

    assertThat(changed.playlist())
        .containsExactly(
            new PlaylistEntry("testRound", Map.of("points", 10), 1),
            new PlaylistEntry("testRound", Map.of("points", 30), 1));
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotChangeTheSettingsOfAnEntry() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10));

    assertThatThrownBy(() ->
            room.withPlaylistEntrySettingsSetBy(BEN, 0, Map.of("points", 30), ACCEPT_ANY_SETTINGS))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void changingTheSettingsOfAThirdEntryOfTwoIsRejected() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 20));

    assertThatThrownBy(() ->
            room.withPlaylistEntrySettingsSetBy(ANNA, 2, Map.of("points", 30), ACCEPT_ANY_SETTINGS))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diesen Eintrag gibt es nicht.");
  }

  @Test
  void onceTheEveningHasStartedTheSettingsOfALaterRoundCannotBeChanged() {
    Room started =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThatThrownBy(() ->
            started.withPlaylistEntrySettingsSetBy(
                ANNA, 1, Map.of("points", 30), ACCEPT_ANY_SETTINGS))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Während des Abends lässt sich die Playlist nicht ändern.");
  }

  @Test
  void settingsThatTheRoundTypeOfTheEntryRejectsAreRejectedWithItsMessage() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10));
    SettingsValidator rejectingAnySettings =
        (roundType, settings) -> {
          throw new RejectionException("Rejected for " + roundType);
        };

    assertThatThrownBy(() ->
            room.withPlaylistEntrySettingsSetBy(ANNA, 0, Map.of("points", 0), rejectingAnySettings))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Rejected for testRound");
  }

  @Test
  void anEveningThatHasStartedCannotBeStartedAgain() {
    var anna = new Nickname("Anna");
    Room started =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(new Nickname("Ben"), Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 10))
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(anna, Instant.EPOCH, BuzzForPointsRound::start);

    assertThatThrownBy(() -> started.startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Abend läuft schon.");
  }

  @Test
  void withoutTheIntroTheEveningStartsInTheRoundBreakBeforeTheFirstRoundWithNoTimeRunning() {
    Room started =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 20))
            .startedBy(ANNA, Instant.EPOCH, 7, TimeUpForPointsRound::start);

    assertThat(started.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(started.upcomingEntry()).contains(started.playlist().getFirst());
    assertThat(started.roundDeadline()).isEmpty();
    assertThat(started.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void onceEveryConnectedPlayerHasAcceptedTheCardTheFirstRoundBeginsAndItsTimeRuns() {
    Room started =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, TimeUpForPointsRound::start);
    Instant accepted = Instant.EPOCH.plusSeconds(20);

    Room firstRound =
        started
            .withReadyDeclaredBy(ANNA, accepted, TimeUpForPointsRound::start)
            .withReadyDeclaredBy(BEN, accepted, TimeUpForPointsRound::start);

    assertThat(firstRound.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(firstRound.match().roundIndex()).isZero();
    assertThat(firstRound.roundDeadline()).contains(accepted.plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void theFirstRoundBeginsWithoutWaitingForAPlayerAwayFromTheCard() {
    Room card =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withPlayerAway(CLEO, Instant.EPOCH);

    Room firstRound =
        card.withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withReadyDeclaredBy(BEN, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(firstRound.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(firstRound.match().roundIndex()).isZero();
  }

  @Test
  void aBotDoesNotHoldUpTheCardOfTheFirstRound() {
    Room card =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .withBotAddedBy(ANNA, Team.BLUE, BotLevel.EASY)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start);

    Room firstRound = card.withReadyDeclaredBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(firstRound.phase()).isEqualTo(RoomPhase.ROUND);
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
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(anna, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterFirstRound =
        started.withRoundActionBy(ben, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH).room();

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
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(anna, Instant.EPOCH, BuzzForPointsRound::start);

    Room afterRound =
        started.withRoundActionBy(ben, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH).room();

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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(secondRoundWithBlueAtFifty.match().scores().get(Team.BLUE)).isEqualTo(50);

    Room afterwards =
        secondRoundWithBlueAtFifty
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room();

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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, eitherRoundType)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    var fronts = new ArrayList<Nickname>();

    for (int round = 1; round <= 3; round++) {
      fronts.add(frontOf(room, Team.BLUE));
      room =
          room.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH).room();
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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

    Room started =
        withBenAway
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(frontOf(started, Team.BLUE)).isEqualTo(CLEO);
  }

  @Test
  void whoWasAwayWhenTheRoundBeganGetsIntoItOnceBackIfTheRoundTakesLatePlayers() {
    Room running = recordingRoundWithoutBen(Map.of("takesLatePlayers", true));
    assertThat(running.match().takesPartInTheRound(BEN)).isFalse();

    Room back = running.withPlayerBack(BEN);

    assertThat(back.match().turnOrder().lineUp().get(Team.BLUE)).containsExactly(CLEO, BEN);
    assertThat(((RecordingRound.State) back.match().round().state()).teams().get(Team.BLUE))
        .containsExactly(CLEO, BEN);
    assertThat(back.withPlayerAway(BEN, Instant.EPOCH).withPlayerBack(BEN).match().round())
        .isEqualTo(back.match().round());
  }

  @Test
  void whoJoinsDuringARoundThatTakesLatePlayersPlaysAtOnce() {
    Room joined =
        recordingRoundWithoutBen(Map.of("takesLatePlayers", true)).joinedBy(DORA, Team.RED);

    assertThat(joined.match().takesPartInTheRound(DORA)).isTrue();
  }

  @Test
  void whoWasAwayWhenTheRoundBeganSitsItOutOtherwise() {
    Room back = recordingRoundWithoutBen(Map.of()).withPlayerBack(BEN);

    assertThat(back.match().takesPartInTheRound(BEN)).isFalse();
  }

  private static Room recordingRoundWithoutBen(Map<String, Object> settings) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .joinedBy(CLEO, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "recordingRound", settings)
        .withPlayerAway(BEN, Instant.EPOCH)
        .startedBy(ANNA, Instant.EPOCH, 7, RecordingRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, RecordingRound::start);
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .joinedBy(CLEO, Team.BLUE);

    Room secondRound =
        cleoJoinedDuringTheFirstRound
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .joinedBy(CLEO, Team.BLUE);

    assertThat(cleoJoinedDuringTheRound.allows(CLEO, RoundAction.BUZZ)).isFalse();
    assertThatThrownBy(() ->
            cleoJoinedDuringTheRound.withRoundActionBy(
                CLEO, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH))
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
  void aPlayerWhoLeavesDuringTheEveningGivesUpTheSeatAndTheEveningGoesOn() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room left = inBreak.leftBy(BEN, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(left.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(left.players()).extracting(Player::nickname).containsExactlyInAnyOrder(ANNA, CLEO);
  }

  @Test
  void theAdminRolePassesOnWhenTheRoomAdminLeavesDuringTheEvening() {
    Room inBreak = inRoundBreakOfAnnaInRedAndBenAndCleoInBlue();

    Room left = inBreak.leftBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start).room();

    assertThat(left.players().stream().filter(Player::admin))
        .extracting(Player::nickname)
        .containsExactly(BEN);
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
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    Room newBenJoined =
        round
            .withPlayerRemovedBy(ANNA, BEN, Instant.EPOCH, BuzzForPointsRound::start)
            .room()
            .joinedBy(BEN, Team.RED);
    Room nextRound =
        newBenJoined
            .withRoundActionBy(CLEO, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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

    Room started =
        withCleoAway
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(lineUpOf(started, Team.BLUE)).containsExactly(BEN, DORA);
    assertThat(started.match().turnOrder().order().get(Team.BLUE)).containsExactly(BEN, CLEO, DORA);
  }

  @Test
  void whenThePlayerInFrontIsRemovedTheTurnGoesToThePlayerAfterThemInTheOrder() {
    Room secondRoundWithCleoInFront =
        roundsOfAnnaInRedAndBenCleoAndDoraInBlue(3)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(frontOf(secondRoundWithCleoInFront, Team.BLUE)).isEqualTo(CLEO);

    Room thirdRound =
        secondRoundWithCleoInFront
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
    assertThat(frontOf(thirdRoundWithDoraInFront, Team.BLUE)).isEqualTo(DORA);

    Room fourthRound =
        thirdRoundWithDoraInFront
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
  void withTheIntroAnEveningStartsInTheIntroUntilEveryPlayerHasArrived() {
    Room inIntro = introOfAnnaInRedAndBenInBlue();

    assertThat(inIntro.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(inIntro.isInIntro()).isTrue();
    assertThat(inIntro.allows(BEN, RoundAction.BUZZ)).isFalse();
    assertThat(inIntro.introEndsAt())
        .contains(Instant.EPOCH.plusMillis(3_000 + 2 * 4_000 + 2_500 + 2 * 4_000));
  }

  @Test
  void theIntroEndsOnItsOwnOnceItsTimeIsUpInTheRoundBreakBeforeTheFirstRound() {
    Room inIntro = introOfAnnaInRedAndBenInBlue();
    Instant end = inIntro.introEndsAt().orElseThrow();

    Room early = inIntro.withIntroEndedIfDue(end.minusMillis(1)).room();
    Room ended = inIntro.withIntroEndedIfDue(end).room();

    assertThat(early.isInIntro()).isTrue();
    assertThat(ended.isInIntro()).isFalse();
    assertThat(ended.isPaused()).isFalse();
    assertThat(ended.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(ended.upcomingEntry()).contains(ended.playlist().getFirst());
    assertThat(ended.roundDeadline()).isEmpty();
    assertThat(ended.allows(BEN, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void theRoomAdminSkipsTheIntroByResumingButNotTheCardOfTheFirstRound() {
    Room inIntro = introOfAnnaInRedAndBenInBlue();

    Room skipped =
        inIntro.resumedBy(ANNA, Instant.EPOCH.plusSeconds(2), BuzzForPointsRound::start).room();

    assertThat(skipped.isInIntro()).isFalse();
    assertThat(skipped.introEndsAt()).isEmpty();
    assertThat(skipped.isPaused()).isFalse();
    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(skipped.upcomingEntry()).contains(skipped.playlist().getFirst());
    assertThat(skipped.allows(BEN, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void afterTheRedCarpetTheHostGreetsEveryPlayerInTurnWhileTheFirstRoundStandsStill() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant greetingStart = Instant.EPOCH.plusMillis(3_000 + 3 * 4_000 + 2_500);

    assertThat(inIntro.greetingStartsAt()).contains(greetingStart);
    assertThat(inIntro.greetings())
        .extracting(Greeting::nickname)
        .containsExactly(ANNA, BEN, CARLA);
    assertThat(inIntro.introEndsAt()).contains(greetingStart.plusMillis(3 * 4_000));
    assertThat(inIntro.isPaused()).isTrue();
    assertThat(inIntro.allows(CARLA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void onceTheLastPlayerIsGreetedTheCardFollowsAndTheTimeOfTheFirstRoundRunsOnlyOnceItStarts() {
    Room inIntro =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.RED)
            .joinedBy(CARLA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, TimeUpForPointsRound::start, true);
    Instant lastGreetingOver = inIntro.greetingStartsAt().orElseThrow().plusMillis(3 * 4_000);

    Room duringLastGreeting = inIntro.withIntroEndedIfDue(lastGreetingOver.minusMillis(1)).room();
    Room afterGreeting = inIntro.withIntroEndedIfDue(lastGreetingOver).room();

    Instant roundStart = lastGreetingOver.plusSeconds(30);
    Room firstRound =
        afterGreeting.withNextRoundStartedBy(ANNA, roundStart, TimeUpForPointsRound::start);

    assertThat(duringLastGreeting.isInIntro()).isTrue();
    assertThat(afterGreeting.isPaused()).isFalse();
    assertThat(afterGreeting.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(afterGreeting.roundDeadline()).isEmpty();
    assertThat(firstRound.roundDeadline())
        .contains(roundStart.plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void aPlayerAwayAtTheStartOfTheGreetingIsNotGreetedAndNotWaitedFor() {
    Room inIntro =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.RED)
            .joinedBy(CARLA, Team.BLUE)
            .withPlayerAway(BEN, Instant.EPOCH)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);

    assertThat(inIntro.greetings()).extracting(Greeting::nickname).containsExactly(ANNA, CARLA);
    assertThat(inIntro.introEndsAt())
        .contains(inIntro.greetingStartsAt().orElseThrow().plusMillis(2 * 4_000));
  }

  @Test
  void aBotInTheRoomIsGreetedLikeEveryConnectedPlayer() {
    Room inIntro =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .withBotAddedBy(ANNA, Team.BLUE, BotLevel.EASY)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);

    assertThat(inIntro.greetings())
        .extracting(Greeting::nickname)
        .containsExactly(ANNA, new Nickname("Byte"));
  }

  @Test
  void inARoomOfFourPlayersEveryPlayerHearsAnotherGreeting() {
    Room inIntro =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.RED)
            .joinedBy(CARLA, Team.BLUE)
            .joinedBy(DORA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);

    assertThat(inIntro.greetings())
        .extracting(Greeting::sentence)
        .doesNotHaveDuplicates()
        .allSatisfy(sentence -> assertThat(sentence).isBetween(0, Room.GREETING_SENTENCES - 1));
  }

  @Test
  void theRoomAdminSkipsRedCarpetAndGreetingByResumingDuringTheSecondOfThreeGreetings() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant duringBensGreeting = inIntro.greetingStartsAt().orElseThrow().plusMillis(5_000);

    Room skipped = inIntro.resumedBy(ANNA, duringBensGreeting, BuzzForPointsRound::start).room();

    assertThat(skipped.isInIntro()).isFalse();
    assertThat(skipped.greetingStartsAt()).isEmpty();
    assertThat(skipped.greetings()).isEmpty();
    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(skipped.allows(CARLA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotSkipTheGreeting() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant duringTheGreeting = inIntro.greetingStartsAt().orElseThrow();

    assertThatThrownBy(() -> inIntro.resumedBy(BEN, duringTheGreeting, BuzzForPointsRound::start))
        .isInstanceOf(RejectionException.class);
    assertThat(inIntro.isInIntro()).isTrue();
  }

  @Test
  void thePlayerBeingGreetedWavesToEveryone() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant duringAnnasGreeting = inIntro.greetingStartsAt().orElseThrow().plusMillis(1_000);

    RoomChange waved = inIntro.withWaveBy(ANNA, duringAnnasGreeting);

    assertThat(waved.effects()).containsExactly(new MatchEffect.Waved(ANNA, duringAnnasGreeting));
    assertThat(waved.room()).isEqualTo(inIntro);
    assertThat(waved.light()).isTrue();
  }

  @Test
  void anotherPlayerCannotWaveWhileAnnaIsGreeted() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant duringAnnasGreeting = inIntro.greetingStartsAt().orElseThrow().plusMillis(1_000);

    assertThatThrownBy(() -> inIntro.withWaveBy(BEN, duringAnnasGreeting))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du wirst gerade nicht begrüßt.");
  }

  @Test
  void annaCannotWaveOnceHerGreetingIsOver() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant afterTheGreeting = inIntro.introEndsAt().orElseThrow();

    assertThatThrownBy(() -> inIntro.withWaveBy(ANNA, afterTheGreeting))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du wirst gerade nicht begrüßt.");
  }

  @Test
  void nobodyCanWaveOnTheRedCarpetBeforeTheGreeting() {
    Room inIntro = introOfAnnaAndBenInRedAndCarlaInBlue();
    Instant onTheRedCarpet = inIntro.greetingStartsAt().orElseThrow().minusMillis(1);

    assertThatThrownBy(() -> inIntro.withWaveBy(ANNA, onTheRedCarpet))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du wirst gerade nicht begrüßt.");
  }

  @Test
  void nobodyCanWaveWithoutAGreeting() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED);

    assertThatThrownBy(() -> lobby.withWaveBy(ANNA, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du wirst gerade nicht begrüßt.");
  }

  private static Room introOfAnnaAndBenInRedAndCarlaInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.RED)
        .joinedBy(CARLA, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);
  }

  private static Room introOfAnnaInRedAndBenInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withNextRoundStartedBy(ANNA, start, TimeUpForPointsRound::start)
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

    assertThatThrownBy(() -> inBreak.withRoundSkippedBy(ANNA, Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Gerade läuft keine Runde.");
  }

  @Test
  void everyRoundThatEndedKeepsThePointsOfEachTeamWithItsMultiplier() {
    Room inSecondRoundBreak =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 30))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 40))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withMultiplierSetBy(ANNA, 1, 2)
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room();

    assertThat(inSecondRoundBreak.match().tallies())
        .containsExactly(
            new RoundTally(0, Map.of(Team.RED, 30, Team.BLUE, 0), false),
            new RoundTally(1, Map.of(Team.RED, 0, Team.BLUE, 80), false));
  }

  @Test
  void aSkippedRoundIsKeptAsSkippedWithoutPoints() {
    Room skipped = roundOfAnnaInRedAndBenInBlue().withRoundSkippedBy(ANNA, Instant.EPOCH);

    assertThat(skipped.match().tallies()).containsExactly(new RoundTally(0, Map.of(), true));
  }

  @Test
  void aNewEveningBeginsWithoutTheRoundsOfThePreviousOne() {
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();

    Room newEvening =
        result
            .withNewEveningPreparedBy(ANNA)
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    assertThat(result.match().tallies()).hasSize(2);
    assertThat(newEvening.match().tallies()).isEmpty();
  }

  @Test
  void
      whenTheRoomAdminCorrectsRedAtOneHundredTwentyByTwentyRedHasOneHundredFortyAndEveryoneIsTold() {
    Room redAtOneHundredTwenty = roundBreakOfAnnaInRedAtOneHundredTwentyAndBenInBlue();

    RoomChange corrected = redAtOneHundredTwenty.withScoreCorrectedBy(ANNA, Team.RED, 20);

    assertThat(corrected.room().match().scores()).isEqualTo(Map.of(Team.RED, 140, Team.BLUE, 0));
    assertThat(corrected.effects())
        .containsExactly(
            new MatchEffect.ScoreChanged(Team.RED, 140),
            new MatchEffect.ScoreCorrected(Team.RED, 20));
  }

  @Test
  void everyCorrectionIsKeptWithTheRoundInWhichItHappened() {
    Room secondRound =
        roundBreakOfAnnaInRedAtOneHundredTwentyAndBenInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    Room corrected = secondRound.withScoreCorrectedBy(ANNA, Team.RED, 20).room();

    assertThat(corrected.match().corrections())
        .containsExactly(new ScoreCorrection(1, Team.RED, 20));
  }

  @Test
  void whenTheRoomAdminCorrectsBlueAtOneHundredTwentyByMinusTwentyBlueHasOneHundred() {
    Room blueAtOneHundredTwenty =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 120))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room();

    RoomChange corrected = blueAtOneHundredTwenty.withScoreCorrectedBy(ANNA, Team.BLUE, -20);

    assertThat(corrected.room().match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 100));
    assertThat(corrected.effects()).contains(new MatchEffect.ScoreCorrected(Team.BLUE, -20));
  }

  @Test
  void aCorrectionWhileTheEveningIsPausedCountsAndTheEveningStaysPaused() {
    Room paused = roundOfAnnaInRedAndBenInBlue().pausedBy(ANNA, Instant.EPOCH);

    Room corrected = paused.withScoreCorrectedBy(ANNA, Team.BLUE, 20).room();

    assertThat(corrected.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
    assertThat(corrected.isPaused()).isTrue();
  }

  @ParameterizedTest
  @ValueSource(ints = {-121, 99_880})
  void
      aCorrectionThatTakesTheScoreBelowZeroOrAboveNinetyNineThousandNineHundredNinetyNineIsRejected(
          int amount) {
    Room redAtOneHundredTwenty = roundBreakOfAnnaInRedAtOneHundredTwentyAndBenInBlue();

    assertThatThrownBy(() -> redAtOneHundredTwenty.withScoreCorrectedBy(ANNA, Team.RED, amount))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Punktestand muss danach zwischen 0 und 99 999 liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {-120, 99_879})
  void aCorrectionMayTakeTheScoreToTheLimitsOfTheAllowedRange(int amount) {
    Room redAtOneHundredTwenty = roundBreakOfAnnaInRedAtOneHundredTwentyAndBenInBlue();

    Room corrected = redAtOneHundredTwenty.withScoreCorrectedBy(ANNA, Team.RED, amount).room();

    assertThat(corrected.match().scores().get(Team.RED)).isEqualTo(120 + amount);
  }

  @Test
  void aCorrectionByZeroIsRejected() {
    Room round = roundOfAnnaInRedAndBenInBlue();

    assertThatThrownBy(() -> round.withScoreCorrectedBy(ANNA, Team.RED, 0))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Eine Korrektur braucht einen Betrag ungleich 0.");
  }

  @Test
  void theScoreCannotBeCorrectedInTheLobbyNorAtTheResult() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED);
    Room result = resultOfAnnaInRedAndBenAndCleoInBlue();

    for (Room room : List.of(lobby, result)) {
      assertThatThrownBy(() -> room.withScoreCorrectedBy(ANNA, Team.RED, 10))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Gerade läuft kein Abend.");
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotCorrectTheScore() {
    Room round = roundOfAnnaInRedAndBenInBlue();

    assertThatThrownBy(() -> round.withScoreCorrectedBy(BEN, Team.BLUE, 10))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void whenTheRoomAdminSkipsTheLastRoundWhileTheEveningIsPausedTheResultIsNotPaused() {
    Room lastRoundPaused =
        inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .pausedBy(ANNA, Instant.EPOCH);

    Room result = lastRoundPaused.withRoundSkippedBy(ANNA, Instant.EPOCH);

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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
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

    Room skipped = pausedWithoutBen.withRoundSkippedBy(ANNA, Instant.EPOCH);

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
            .startedBy(ANNA, Instant.EPOCH, 7, TurnForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, TurnForPointsRound::start);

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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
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

    Room empty =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .leftBy(ANNA, annaLeft, BuzzForPointsRound::start)
            .room();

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
        .startedBy(ANNA, Instant.EPOCH, 7, TurnForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, TurnForPointsRound::start);
  }

  @Test
  void aDeadlineThatTheRoundTypeSetsFromAnActionAfterAPauseRunsItsFullTimeFromTheAction() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room pausedForAMinute =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .pausedBy(ANNA, start.plusSeconds(5))
            .resumedBy(ANNA, start.plusSeconds(65), RecordingRound::start)
            .room();

    Room afterBuzz =
        pausedForAMinute
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(70))
            .room();

    assertThat(afterBuzz.roundTimeLimit())
        .contains(
            new TimeLimit(
                start.plusSeconds(70), start.plusSeconds(70).plus(RecordingRound.TIME_TO_ANSWER)));
  }

  @Test
  void theEndOfATimeLimitReachesTheRoundTypeAtItsMomentInTheTimeOfTheRoundEvenWhenNoticedLater() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room answering =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .pausedBy(ANNA, start.plusSeconds(5))
            .resumedBy(ANNA, start.plusSeconds(65), RecordingRound::start)
            .room()
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(70))
            .room();

    Room afterwards = answering.withRoundTimeUpIfDue(start.plusSeconds(92)).room();

    assertThat(eventsOf(afterwards).getLast())
        .isEqualTo(new TimeUp(start.plusSeconds(10).plus(RecordingRound.TIME_TO_ANSWER)));
  }

  @Test
  void removingThePlayerAtTurnEndsTheirTimeAtTheMomentOfTheRemovalInTheTimeOfTheRound() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room benAnswering =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .pausedBy(ANNA, start.plusSeconds(5))
            .resumedBy(ANNA, start.plusSeconds(65), RecordingRound::start)
            .room()
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(70))
            .room();

    Room withoutBen =
        benAnswering
            .withPlayerRemovedBy(ANNA, BEN, start.plusSeconds(75), RecordingRound::start)
            .room();

    assertThat(eventsOf(withoutBen).getLast()).isEqualTo(new TimeUp(start.plusSeconds(15)));
  }

  @Test
  void
      thePlayerAtTurnRemovedDuringAPauseHasTheirTimeEndedOnResumingAtThatMomentInTheTimeOfTheRound() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room pausedWithoutBen =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(10))
            .room()
            .pausedBy(ANNA, start.plusSeconds(15))
            .withPlayerRemovedBy(ANNA, BEN, start.plusSeconds(20), RecordingRound::start)
            .room();

    Room resumed =
        pausedWithoutBen.resumedBy(ANNA, start.plusSeconds(75), RecordingRound::start).room();

    assertThat(eventsOf(resumed).getLast()).isEqualTo(new TimeUp(start.plusSeconds(15)));
  }

  @Test
  void
      aRemovedPlayerWhoWasNotYetAtTurnDoesNotComeToTurnInThatRoundAndTheRoundGoesOnWithTheOthers() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room annaAnswering =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(1))
            .room();

    Room afterAnnasTime =
        annaAnswering
            .withPlayerRemovedBy(ANNA, BEN, start.plusSeconds(2), RecordingRound::start)
            .room()
            .withRoundTimeUpIfDue(start.plusSeconds(1).plus(RecordingRound.TIME_TO_ANSWER))
            .room();

    assertThat(afterAnnasTime.allows(CLEO, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void
      whenThePlayerAloneAtTurnIsRemovedTheRoundTypeLearnsOfItBeforeTheirTimeRunsOutAndGoesOnAsAfterIt() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room benAloneAtTurn =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(1))
            .room();

    Room withoutBen =
        benAloneAtTurn
            .withPlayerRemovedBy(ANNA, BEN, start.plusSeconds(2), RecordingRound::start)
            .room();

    assertThat(eventsOf(withoutBen))
        .endsWith(new PlayerLeft(BEN, start.plusSeconds(2)), new TimeUp(start.plusSeconds(2)));
    assertThat(withoutBen.allows(ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void whenTheRoundTypePassesTheTurnOnItsOwnAsThePlayerAtTurnIsRemovedTheirTimeDoesNotRunOut() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room benAloneAtTurn =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start, Map.of("passesTurnOnLeaving", true))
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start.plusSeconds(1))
            .room();

    Room withoutBen =
        benAloneAtTurn
            .withPlayerRemovedBy(ANNA, BEN, start.plusSeconds(2), RecordingRound::start)
            .room();

    assertThat(eventsOf(withoutBen)).doesNotHaveAnyElementsOfTypes(TimeUp.class);
    assertThat(withoutBen.allows(ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void
      aPlayerRemovedWhileTheEveningIsPausedLeavesTheRoundAtTheStartOfThePauseInTheTimeOfTheRound() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room paused =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start).pausedBy(ANNA, start.plusSeconds(15));

    Room withoutCleo =
        paused.withPlayerRemovedBy(ANNA, CLEO, start.plusSeconds(20), RecordingRound::start).room();

    assertThat(eventsOf(withoutCleo)).containsExactly(new PlayerLeft(CLEO, start.plusSeconds(15)));
  }

  @Test
  void showMomentsOfTheRoundTypeOnLearningThatAPlayerLeftReachEveryone() {
    Room round = recordingRoundOfAnnaInRedAndBenAndCleoInBlue(Instant.EPOCH);

    RoomChange withoutCleo =
        round.withPlayerRemovedBy(ANNA, CLEO, Instant.EPOCH, RecordingRound::start);

    assertThat(withoutCleo.effects())
        .containsExactly(
            new MatchEffect.OfRound(
                "recordingRound", new ForEveryone(new RecordingRound.Gone("Cleo"))));
  }

  @Test
  void aRoundTypeThatWantsToGoOnAfterThreeSecondsIsWokenThenWithoutAnyRemainingTimeShownBefore() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room round =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start, Map.of("wakeUpAfterSeconds", 3));

    Room justBefore = round.withRoundWakeUpIfDue(start.plusMillis(2_999)).room();
    Room afterwards = justBefore.withRoundWakeUpIfDue(start.plusSeconds(3)).room();

    assertThat(justBefore).isEqualTo(round);
    assertThat(round.roundTimeLimit()).isEmpty();
    assertThat(eventsOf(afterwards)).containsExactly(new WakeUp(start.plusSeconds(3)));
  }

  @Test
  void
      aRoundTypeDueToGoOnWhileTheEveningIsPausedGoesOnOnceTheTimeThatWasLeftHasPassedAfterResuming() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room paused =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start, Map.of("wakeUpAfterSeconds", 3))
            .pausedBy(ANNA, start.plusSeconds(1));

    Room duringThePause = paused.withRoundWakeUpIfDue(start.plusSeconds(30)).room();
    Room resumed =
        duringThePause.resumedBy(ANNA, start.plusSeconds(61), RecordingRound::start).room();
    Room justBefore = resumed.withRoundWakeUpIfDue(start.plusMillis(62_999)).room();
    Room afterwards = justBefore.withRoundWakeUpIfDue(start.plusSeconds(63)).room();

    assertThat(duringThePause).isEqualTo(paused);
    assertThat(justBefore).isEqualTo(resumed);
    assertThat(resumed.roundWakeUp()).contains(start.plusSeconds(63));
    assertThat(eventsOf(afterwards)).containsExactly(new WakeUp(start.plusSeconds(3)));
  }

  @Test
  void afterARestartTheWakeUpOfARoundComesWithTheTimeThatWasLeftAtTheStopOnceTheRoomAdminResumes() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room restarted =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start, Map.of("wakeUpAfterSeconds", 3))
            .restartedAt(start.plusSeconds(1), start.plusSeconds(100))
            .withPlayerBack(ANNA);

    Room resumed = restarted.resumedBy(ANNA, start.plusSeconds(100), RecordingRound::start).room();

    assertThat(restarted.withRoundWakeUpIfDue(start.plusSeconds(100)).room()).isEqualTo(restarted);
    assertThat(resumed.roundWakeUp()).contains(start.plusSeconds(102));
  }

  @Test
  void aWakeUpDueAtTheSameMomentAsTheEndOfATimeLimitReachesTheRoundTypeFirst() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Instant endOfAnswer = start.plus(RecordingRound.TIME_TO_ANSWER);
    Room benAnswering =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(
                start,
                Map.of("wakeUpAfterSeconds", (int) RecordingRound.TIME_TO_ANSWER.toSeconds()))
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), start)
            .room();

    Room afterwards = benAnswering.withRoundTimeUpIfDue(endOfAnswer).room();

    assertThat(eventsOf(afterwards)).endsWith(new WakeUp(endOfAnswer), new TimeUp(endOfAnswer));
  }

  @Test
  void theWakeUpOfARoundLapsesOnceTheRoundIsOver() {
    Room round =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(
            Instant.EPOCH, Map.of("wakeUpAfterSeconds", 3));

    Room skipped = round.withRoundSkippedBy(ANNA, Instant.EPOCH);

    assertThat(skipped.roundWakeUp()).isEmpty();
    assertThat(skipped.withRoundWakeUpIfDue(Instant.EPOCH.plusSeconds(3)).room())
        .isEqualTo(skipped);
  }

  @Test
  void theTextOfAnAnswerReachesTheRoundTypeWithoutTheSpacesAroundIt() {
    Room annaAnswering = annaAnsweringInRecordingRound();

    Room answered =
        annaAnswering
            .withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("  Kölner Dom \n", null), Instant.EPOCH)
            .room();

    assertThat(eventsOf(answered).getLast())
        .isEqualTo(
            new PlayerActed(
                ANNA, RoundAction.ANSWER, new RoundInput("Kölner Dom", null), Instant.EPOCH));
  }

  @Test
  void anAnswerOfOnlySpacesIsRejectedWithoutBeingCounted() {
    Room annaAnswering = annaAnsweringInRecordingRound();

    assertThatThrownBy(() ->
            annaAnswering.withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("   ", null), Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte gib eine Antwort ein.");
  }

  @Test
  void anAnswerOfMoreThan200CharactersIsRejectedWithoutBeingCounted() {
    Room annaAnswering = annaAnsweringInRecordingRound();

    assertThatThrownBy(() ->
            annaAnswering.withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("a".repeat(201), null), Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Eingabe ist zu lang.");
  }

  @Test
  void anAnswerOf200CharactersBetweenSpacesReachesTheRoundType() {
    Room annaAnswering = annaAnsweringInRecordingRound();

    Room answered =
        annaAnswering
            .withRoundActionBy(
                ANNA,
                RoundAction.ANSWER,
                new RoundInput(" " + "a".repeat(200) + " ", null),
                Instant.EPOCH)
            .room();

    assertThat(((PlayerActed) eventsOf(answered).getLast()).input().text()).hasSize(200);
  }

  @Test
  void anAnswerThatTheRoundTypeRejectsIsNotCountedAndTheRoundTypeTellsWhy() {
    Room annaAnswering = annaAnsweringInRecordingRound(Map.of("maxAnswerLength", 80));

    assertThatThrownBy(() ->
            annaAnswering.withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("a".repeat(90), null), Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage(RecordingRound.ANSWER_TOO_LONG);
  }

  @Test
  void theRoundTypeChecksOnlyAnAnswerThatThePlatformAccepts() {
    Room annaAnswering = annaAnsweringInRecordingRound(Map.of("maxAnswerLength", 80));

    assertThatThrownBy(() ->
            annaAnswering.withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("a".repeat(201), null), Instant.EPOCH))
        .hasMessage("Die Eingabe ist zu lang.");
  }

  @Test
  void anActionOnlyForTheRoomAdminIsNeitherOfferedToNorTakenFromAnotherPlayer() {
    Room benAnswering =
        recordingRoundOfAnnaInRedAndBenAndCleoInBlue(Instant.EPOCH)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room();

    assertThat(benAnswering.allows(BEN, RoundAction.ACCEPT_ANSWER)).isFalse();
    assertThatThrownBy(() ->
            benAnswering.withRoundActionBy(
                BEN, RoundAction.ACCEPT_ANSWER, RoundInput.none(), Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void theRoomAdminWhoTakesNoPartInTheRoundCanCarryOutAnActionOnlyForTheRoomAdmin() {
    Room roundWithoutAnna =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(DORA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "recordingRound", Map.of())
            .withPlayerAway(ANNA, Instant.EPOCH)
            .startedBy(ANNA, Instant.EPOCH, 7, RecordingRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, RecordingRound::start)
            .withPlayerBack(ANNA);

    Room accepted =
        roundWithoutAnna
            .withRoundActionBy(ANNA, RoundAction.ACCEPT_ANSWER, RoundInput.none(), Instant.EPOCH)
            .room();

    assertThat(roundWithoutAnna.allows(ANNA, RoundAction.ACCEPT_ANSWER)).isTrue();
    assertThat(eventsOf(accepted))
        .containsExactly(
            new PlayerActed(ANNA, RoundAction.ACCEPT_ANSWER, RoundInput.none(), Instant.EPOCH));
  }

  @Test
  void aTeammateOfTheAnsweringPlayerMakesASuggestionThatReachesTheRoundTypeTrimmedWithItsChoice() {
    Room benAnswering = benAnsweringInRecordingRound();

    Room suggested =
        benAnswering
            .withRoundActionBy(
                CLEO, RoundAction.SUGGEST, new RoundInput("  Feld drei ", 3), Instant.EPOCH)
            .room();

    assertThat(eventsOf(suggested).getLast())
        .isEqualTo(
            new PlayerActed(
                CLEO, RoundAction.SUGGEST, new RoundInput("Feld drei", 3), Instant.EPOCH));
  }

  @Test
  void aSuggestionOfAPlayerFromTheOtherTeamIsRejectedWithoutBeingCounted() {
    Room benAnswering = benAnsweringInRecordingRound();

    assertThatThrownBy(() ->
            benAnswering.withRoundActionBy(
                ANNA, RoundAction.SUGGEST, new RoundInput("Feld drei", 3), Instant.EPOCH))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
    assertThat(benAnswering.allows(ANNA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void whenTheTimeOfTheLastWaitingPlayerIsUpTheRecordingRoundRunsWithoutAnyTimeLimit() {
    Instant end = Instant.EPOCH.plus(RecordingRound.TIME_TO_ANSWER);
    Room cleoAnswering =
        annaAnsweringInRecordingRound()
            .withRoundTimeUpIfDue(end)
            .room()
            .withRoundTimeUpIfDue(end.plus(RecordingRound.TIME_TO_ANSWER))
            .room();

    Room afterwards =
        cleoAnswering
            .withRoundTimeUpIfDue(end.plus(RecordingRound.TIME_TO_ANSWER.multipliedBy(2)))
            .room();

    assertThat(afterwards.roundTimeLimit()).isEmpty();
  }

  @Test
  void withSixPlacesSetForFourPlayersTwoVisitorsJoinAndTheThirdIsToldTheRoomIsFull() {
    Room withSixPlaces = lobbyOfAnnaWith(3).withMaxPlayersSetBy(ANNA, 6);
    Room full =
        withSixPlaces
            .joinedBy(new Nickname("Besucher 1"), Team.RED)
            .joinedBy(new Nickname("Besucher 2"), Team.BLUE);

    assertThat(full.players()).hasSize(6);
    assertThatThrownBy(() -> full.joinedBy(new Nickname("Besucher 3"), Team.RED))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Raum ist voll.");
  }

  @Test
  void fewerPlacesThanThePlayersInTheRoomAreRejectedWithTheNumberOfPlayers() {
    Room withFivePlayers = lobbyOfAnnaWith(4);

    assertThatThrownBy(() -> withFivePlayers.withMaxPlayersSetBy(ANNA, 4))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Im Raum sind schon 5 Spieler.");
  }

  @ParameterizedTest
  @ValueSource(ints = {1, 13})
  void aNumberOfPlacesOutsideTwoToTwelveIsRejectedAndTheTwelvePlacesStay(int maxPlayers) {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED);

    assertThatThrownBy(() -> lobby.withMaxPlayersSetBy(ANNA, maxPlayers))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Spielerplätze muss zwischen 2 und 12 liegen.");
    assertThat(lobby.maxPlayers()).isEqualTo(12);
  }

  @Test
  void theNumberOfPlacesCannotBeChangedDuringTheEvening() {
    Room round = roundOfAnnaInRedAndBenInBlue();

    assertThatThrownBy(() -> round.withMaxPlayersSetBy(ANNA, 6))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Spielerplätze lässt sich nur in der Lobby ändern.");
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotChangeTheNumberOfPlaces() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThatThrownBy(() -> lobby.withMaxPlayersSetBy(BEN, 6))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void aNewRoomHasTheLookPixel() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED);

    assertThat(room.look()).isEqualTo(RoomLook.PIXEL);
  }

  @Test
  void theRoomAdminHandsTheRoleToAConnectedPlayerAndStaysOnTheSeatAsAnOrdinaryPlayer() {
    var marc = new Nickname("Marc");
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(marc, Team.BLUE);

    Room handedOver = room.withAdminHandedOverBy(ANNA, marc);

    assertThat(handedOver.players())
        .containsExactly(
            new Player(ANNA, Team.RED, false, true, null),
            new Player(marc, Team.BLUE, true, true, null));
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotHandItToAnotherPlayer() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE).joinedBy(CLEO, Team.BLUE);

    assertThatThrownBy(() -> room.withAdminHandedOverBy(BEN, CLEO))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void theRoleRoomAdminCannotBeHandedToAPlayerWhoIsAway() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlayerAway(BEN, Instant.EPOCH);

    assertThatThrownBy(() -> room.withAdminHandedOverBy(ANNA, BEN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.");
  }

  @Test
  void theRoomAdminCannotHandTheRoleToThemselves() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThatThrownBy(() -> room.withAdminHandedOverBy(ANNA, ANNA))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du hast die Rolle Raum-Admin schon.");
  }

  @Test
  void afterTheRoomAdminHandedTheRoleOverNoPlannedHandoverFallsDue() {
    Room awayAdmin =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .joinedBy(CLEO, Team.BLUE)
            .withPlayerAway(ANNA, Instant.EPOCH);

    Room handedOver = awayAdmin.withAdminHandedOverBy(ANNA, CLEO);

    assertThat(handedOver.adminHandoverAt()).isNull();
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotCloseTheRoom() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThatThrownBy(() -> room.requireClosableBy(BEN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
  }

  @Test
  void theRoomAdminChoosesTheAnimatedLookForARoomInPixel() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED);

    Room animated = room.withLookSetBy(ANNA, RoomLook.ANIMATED);

    assertThat(animated.look()).isEqualTo(RoomLook.ANIMATED);
    assertThat(animated.withLookSetBy(ANNA, RoomLook.PIXEL).look()).isEqualTo(RoomLook.PIXEL);
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotChangeTheLookAndPixelStays() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThatThrownBy(() -> room.withLookSetBy(BEN, RoomLook.ANIMATED))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das darf nur der Raum-Admin.");
    assertThat(room.look()).isEqualTo(RoomLook.PIXEL);
  }

  @Test
  void theRoomAdminChangesTheLookDuringARoundWhichRunsOnWithTheSameScoresTimeAndTurn() {
    Room round = annaAnsweringInRecordingRound();

    Room animated = round.withLookSetBy(ANNA, RoomLook.ANIMATED);

    assertThat(animated.look()).isEqualTo(RoomLook.ANIMATED);
    assertThat(animated.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(animated.match()).isEqualTo(round.match());
  }

  private static Room lobbyOfAnnaWith(int otherPlayers) {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED);
    for (int number = 1; number <= otherPlayers; number++) {
      room = room.joinedBy(new Nickname("Spieler " + number), Team.BLUE);
    }
    return room;
  }

  private static Room annaAnsweringInRecordingRound() {
    return annaAnsweringInRecordingRound(Map.of());
  }

  private static Room benAnsweringInRecordingRound() {
    return recordingRoundOfAnnaInRedAndBenAndCleoInBlue(Instant.EPOCH)
        .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static Room annaAnsweringInRecordingRound(Map<String, Object> settings) {
    return recordingRoundOfAnnaInRedAndBenAndCleoInBlue(Instant.EPOCH, settings)
        .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static List<RoundEvent> eventsOf(Room room) {
    return ((RecordingRound.State) room.match().round().state()).events();
  }

  private static Room recordingRoundOfAnnaInRedAndBenAndCleoInBlue(Instant start) {
    return recordingRoundOfAnnaInRedAndBenAndCleoInBlue(start, Map.of());
  }

  private static Room recordingRoundOfAnnaInRedAndBenAndCleoInBlue(
      Instant start, Map<String, Object> settings) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .joinedBy(CLEO, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "recordingRound", settings)
        .startedBy(ANNA, start, 7, RecordingRound::start)
        .withNextRoundStartedBy(ANNA, start, RecordingRound::start);
  }

  private static Room roundOfAnnaInRedAndBenInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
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
    return room.startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
  }

  private static Room resultOfAnnaInRedAndBenAndCleoInBlue() {
    return inRoundBreakOfAnnaInRedAndBenAndCleoInBlue()
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
        .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static Room roundBreakOfAnnaInRedAtOneHundredTwentyAndBenInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 120))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
        .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static Room inRoundBreakOfAnnaInRedAndBenAndCleoInBlue() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .joinedBy(CLEO, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 20))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
        .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static Nickname frontOf(Room room, Team team) {
    return lineUpOf(room, team).getFirst();
  }

  private static List<Nickname> lineUpOf(Room room, Team team) {
    return ((BuzzForPointsRound.State) room.match().round().state()).teams().get(team);
  }
}
