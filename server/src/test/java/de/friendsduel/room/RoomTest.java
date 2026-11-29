package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

class RoomTest {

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
  void whenARoundOtherThanTheLastEndsTheNextRoundOfThePlaylistBeginsAndThePointsStay() {
    var anna = new Nickname("Anna");
    var ben = new Nickname("Ben");
    Room started =
        Room.openedBy("ABCDE", anna, Team.RED)
            .joinedBy(ben, Team.BLUE)
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(anna, "buzzForPoints", Map.of("points", 20))
            .startedBy(anna, Instant.EPOCH, 7, BuzzForPointsRound::start);

    Room afterFirstRound =
        started
            .withRoundActionBy(ben, RoundAction.BUZZ, Instant.EPOCH, BuzzForPointsRound::start)
            .room();

    assertThat(afterFirstRound.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(afterFirstRound.match().roundIndex()).isEqualTo(1);
    assertThat(afterFirstRound.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
    assertThat(afterFirstRound.match().round().allows(anna, RoundAction.BUZZ)).isTrue();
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

    Room afterRound =
        started
            .withRoundActionBy(ben, RoundAction.BUZZ, Instant.EPOCH, BuzzForPointsRound::start)
            .room();

    assertThat(afterRound.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 30));
  }
}
