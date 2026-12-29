package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** The room admin who runs the evening without playing, for example at the television. */
class DirectorTest {

  private static final Instant START = Instant.parse("2027-01-01T20:00:00Z");
  private static final Nickname DIRECTOR = new Nickname("Regie");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final UUID ACCOUNT = UUID.randomUUID();

  @Test
  void aRoomOpenedWithoutPlayingHasARoomAdminButNoPlayer() {
    Room room = Room.openedByDirector("ABCDE");

    assertThat(room.players()).isEmpty();
    assertThat(room.directors()).containsExactly(new Director(DIRECTOR, true, true));
  }

  @Test
  void theFirstPlayerWhoJoinsDoesNotTakeOverTheRole() {
    assertThat(roomOfTwo().players()).extracting(Player::admin).containsExactly(false, false);
  }

  @Test
  void aDirectorTakesNoPlaceInTheRoom() {
    Room full = roomOfTwo().withMaxPlayersSetBy(DIRECTOR, 2);

    assertThatThrownBy(() -> full.joinedBy(new Nickname("Cleo"), Team.RED))
        .hasMessage("Der Raum ist voll.");
  }

  @Test
  void twoPlayersPlayAWholeRoundThatTheDirectorStarts() {
    Room round = roundOfTwo();

    assertThat(round.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(round.allows(ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(round.allows(DIRECTOR, RoundAction.BUZZ)).isFalse();
    assertThat(round.allows(DIRECTOR, RoundAction.ACCEPT_ANSWER)).isTrue();
    assertThat(round.pausedBy(DIRECTOR, START).isPaused()).isTrue();
  }

  @Test
  void theEveningStillNeedsAPlayerInBothTeams() {
    Room room =
        Room.openedByDirector("ABCDE")
            .joinedBy(ANNA, Team.RED)
            .withPlaylistEntryAddedBy(DIRECTOR, "buzzForPoints", Map.of("points", 10));

    assertThatThrownBy(() -> room.startedBy(DIRECTOR, START, 7, BuzzForPointsRound::start))
        .hasMessage("Team Blau braucht noch einen verbundenen Spieler.");
  }

  @Test
  void nobodyWaitsForADirectorToAcceptTheNextGame() {
    Room announced = started();

    assertThatThrownBy(
            () -> announced.withReadyDeclaredBy(DIRECTOR, START, BuzzForPointsRound::start))
        .hasMessage("Du spielst nicht mit.");
    assertThat(
            announced
                .withReadyDeclaredBy(ANNA, START, BuzzForPointsRound::start)
                .withReadyDeclaredBy(BEN, START, BuzzForPointsRound::start)
                .phase())
        .isEqualTo(RoomPhase.ROUND);
  }

  @Test
  void aSurpriseIsHiddenFromTheScreenOfTheDirectorOnceTheEveningRuns() {
    Room lobby =
        roomOfTwo()
            .withPlaylistEntryAddedBy(DIRECTOR, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(DIRECTOR, "buzzForPoints", Map.of("points", 20))
            .withEveningPreviewSetBy(DIRECTOR, EveningPreview.SURPRISE);
    Room running = lobby.startedBy(DIRECTOR, START, 7, BuzzForPointsRound::start);

    assertThat(lobby.isHiddenFrom(1, Optional.of(DIRECTOR), START)).isFalse();
    assertThat(running.isHiddenFrom(1, Optional.of(DIRECTOR), START)).isTrue();
  }

  @Test
  void theRoleGoesToAPhoneAndBack() {
    Room atThePhone = roomOfTwo().withAdminHandedOverBy(DIRECTOR, ANNA);

    assertThat(admins(atThePhone)).containsExactly(ANNA);
    assertThat(admins(atThePhone.withAdminHandedOverBy(ANNA, DIRECTOR))).containsExactly(DIRECTOR);
  }

  @Test
  void aTelevisionSwitchedOffLeavesTheRoleToAPlayerAfterTwoMinutes() {
    Room away = roomOfTwo().withPlayerAway(DIRECTOR, START);

    Instant due = START.plus(Duration.ofMinutes(2));
    assertThat(admins(away.withAdminHandedOverIfDue(due.minusMillis(1)))).containsExactly(DIRECTOR);
    Room handedOver = away.withAdminHandedOverIfDue(due);
    assertThat(admins(handedOver)).containsExactly(ANNA);
    assertThat(admins(handedOver.withPlayerBack(DIRECTOR))).containsExactly(ANNA);
  }

  @Test
  void aTelevisionThatLoadsAnewDuringARoundRunsOnWithoutPlaying() {
    Room round = roundOfTwo();

    assertThat(round.withPlayerAway(DIRECTOR, START).withPlayerBack(DIRECTOR)).isEqualTo(round);
  }

  @Test
  void aDirectorWhoLeavesDuringARoundPassesTheRoleOnAndTheRoundGoesOn() {
    Room left = roundOfTwo().leftBy(DIRECTOR, START, BuzzForPointsRound::start).room();

    assertThat(left.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(left.isPaused()).isFalse();
    assertThat(left.directors()).isEmpty();
    assertThat(admins(left)).containsExactly(ANNA);
  }

  @Test
  void aRoomWithOnlyItsDirectorIsNotAbandonedUntilTheyAreGoneToo() {
    Room empty =
        Room.openedByDirector("ABCDE")
            .joinedBy(ANNA, Team.RED)
            .leftBy(ANNA, START, BuzzForPointsRound::start)
            .room();

    assertThat(empty.abandonedAt()).isEmpty();
    assertThat(empty.withPlayerAway(DIRECTOR, START).abandonedAt()).isPresent();
    assertThat(empty.withPlayerAway(DIRECTOR, START).withPlayerBack(DIRECTOR).abandonedAt())
        .isEmpty();
  }

  @Test
  void whoStopsPlayingStaysRoomAdminAndLeavesNicknameAndAccountToThePhone() {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED, null, ACCOUNT)
            .joinedBy(BEN, Team.BLUE)
            .withPlayingStoppedBy(ANNA, DIRECTOR);

    assertThat(admins(room)).containsExactly(DIRECTOR);
    assertThat(room.players()).extracting(Player::nickname).containsExactly(BEN);
    assertThat(room.seatOf(ACCOUNT)).isEmpty();
    assertThat(room.joinedBy(ANNA, Team.RED, null, ACCOUNT).players()).hasSize(2);
  }

  @Test
  void onlyTheRoomAdminStopsPlayingAndOnlyInTheLobby() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);
    Room running =
        room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start);

    assertThatThrownBy(() -> room.withPlayingStoppedBy(BEN, DIRECTOR))
        .hasMessage("Das darf nur der Raum-Admin.");
    assertThatThrownBy(() -> running.withPlayingStoppedBy(ANNA, DIRECTOR))
        .hasMessage("Ob du mitspielst, lässt sich nur in der Lobby ändern.");
  }

  @Test
  void aDirectorWhoStartsPlayingTakesAPlaceAndStaysRoomAdmin() {
    Nickname cleo = new Nickname("Cleo");

    Room room = roomOfTwo().withPlayingStartedBy(DIRECTOR, cleo, Team.RED, null, null);

    assertThat(room.directors()).isEmpty();
    assertThat(admins(room)).containsExactly(cleo);
    assertThat(room.players()).hasSize(3);
  }

  @Test
  void aDirectorDoesNotTakeASecondPlaceForAnAccountThatPlaysAlready() {
    Room room = Room.openedByDirector("ABCDE").joinedBy(ANNA, Team.RED, null, ACCOUNT);

    assertThatThrownBy(() -> room.withPlayingStartedBy(DIRECTOR, BEN, Team.BLUE, null, ACCOUNT))
        .hasMessage("Du spielst schon auf einem anderen Gerät mit.");
  }

  @Test
  void aDirectorHasNoVote() {
    GameChoice byVote = new GameChoice(GameChooser.PLAYERS, VoteMethod.MAJORITY, 1, 3, 60);
    Room voting =
        roomOfTwo()
            .withGameChoiceSetBy(DIRECTOR, byVote)
            .withVoteOpenedBy(DIRECTOR, List.of(BuzzForPointsRound.entryOf(10)), START, 7);

    assertThatThrownBy(() -> voting.withVotesBy(DIRECTOR, List.of("buzzForPoints"), true, START))
        .hasMessage("Du spielst nicht mit.");
    assertThat(voting.withVoteClosedBy(DIRECTOR, START).vote().isClosed()).isTrue();
  }

  private static Room roomOfTwo() {
    return Room.openedByDirector("ABCDE").joinedBy(ANNA, Team.RED).joinedBy(BEN, Team.BLUE);
  }

  private static Room started() {
    return roomOfTwo()
        .withPlaylistEntryAddedBy(DIRECTOR, "buzzForPoints", Map.of("points", 10))
        .startedBy(DIRECTOR, START, 7, BuzzForPointsRound::start);
  }

  private static Room roundOfTwo() {
    return started().withNextRoundStartedBy(DIRECTOR, START, BuzzForPointsRound::start);
  }

  private static List<Nickname> admins(Room room) {
    return java.util.stream.Stream.concat(
            room.players().stream().filter(Player::admin).map(Player::nickname),
            room.directors().stream().filter(Director::admin).map(Director::nickname))
        .toList();
  }
}
