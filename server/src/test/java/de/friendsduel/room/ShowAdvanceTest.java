package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ShowAdvanceTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.EPOCH;
  private static final Instant RESULT_ENDS = START.plus(TimeUpForPointsRound.TIME_LIMIT);

  @Test
  void aRoomOpenedWithoutASettingGoesOnByItself() {
    assertThat(Room.openedBy("ABCDE", ANNA, Team.RED).advance()).isEqualTo(ShowAdvance.AUTOMATIC);
  }

  @Test
  void aRoomSavedBeforeTheSettingGoesOnByItself() {
    Room saved =
        new Room(
            "ABCDE",
            java.util.List.of(),
            null,
            null,
            java.util.List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);

    assertThat(saved.advance()).isEqualTo(ShowAdvance.AUTOMATIC);
  }

  @Test
  void theRegistryOpensARoomWithTheAdvanceItIsGiven() {
    var registry = new RoomRegistry(new InMemoryRoomStore(), java.time.Clock.systemUTC());

    Room opened = registry.open(ANNA, Team.RED, null, null, ShowAdvance.MANUAL);

    assertThat(opened.advance()).isEqualTo(ShowAdvance.MANUAL);
  }

  @Test
  void withTheRoomAdminMovingOnTheShowHoldsOnceTheResultOfAQuestionEnds() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    assertThat(held.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(held.isInStandings()).isTrue();
    assertThat(held.isPaused()).isTrue();
    assertThat(held.waitsForTheRoomAdmin(RESULT_ENDS)).isTrue();
    assertThat(held.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void theShowStaysHeldHoweverLongTheRoomAdminWaits() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    Room later = held.withRoundTimeUpIfDue(RESULT_ENDS.plusSeconds(600)).room();

    assertThat(later.isInStandings()).isTrue();
    assertThat(later.phase()).isEqualTo(RoomPhase.ROUND);
  }

  @Test
  void onceTheRoomAdminMovesOnWhatWasDueHappensAtOnce() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    Room movedOn =
        held.resumedBy(ANNA, RESULT_ENDS.plusSeconds(30), TimeUpForPointsRound::start).room();

    assertThat(movedOn.isPaused()).isFalse();
    assertThat(movedOn.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(movedOn.match().scores()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void onlyTheRoomAdminMovesTheShowOn() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    assertThatThrownBy(() -> held.resumedBy(BEN, RESULT_ENDS, TimeUpForPointsRound::start))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void goingOnByItselfTheShowDoesNotHold() {
    Room next = firstRound(ShowAdvance.AUTOMATIC).withRoundTimeUpIfDue(RESULT_ENDS).room();

    assertThat(next.isPaused()).isFalse();
    assertThat(next.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(next.match().scores()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void beforeTheResultEndsTheShowDoesNotHold() {
    Room running =
        firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS.minusMillis(1)).room();

    assertThat(running.isPaused()).isFalse();
    assertThat(running.waitsForTheRoomAdmin(RESULT_ENDS.minusMillis(1))).isFalse();
  }

  @Test
  void skippingTheRoundWhileTheShowHoldsEndsTheHold() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    Room skipped = held.withRoundSkippedBy(ANNA, RESULT_ENDS.plusSeconds(5));

    assertThat(skipped.isInStandings()).isFalse();
    assertThat(skipped.isPaused()).isFalse();
    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void onlyTheRoomAdminChangesTheSetting() {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThatThrownBy(() ->
            room.withShowAdvanceSetBy(BEN, ShowAdvance.MANUAL, START, TimeUpForPointsRound::start))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void theRoomAdminChangesTheSettingDuringTheEvening() {
    Room changed =
        firstRound(ShowAdvance.AUTOMATIC)
            .withShowAdvanceSetBy(ANNA, ShowAdvance.MANUAL, START, TimeUpForPointsRound::start)
            .room();

    assertThat(changed.advance()).isEqualTo(ShowAdvance.MANUAL);
    assertThat(changed.withRoundTimeUpIfDue(RESULT_ENDS).room().isInStandings()).isTrue();
  }

  @Test
  void switchedToGoOnByItselfWhileTheShowHoldsTheShowGoesOnAtOnce() {
    Room held = firstRound(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS).room();

    Room goneOn =
        held.withShowAdvanceSetBy(
                ANNA,
                ShowAdvance.AUTOMATIC,
                RESULT_ENDS.plusSeconds(3),
                TimeUpForPointsRound::start)
            .room();

    assertThat(goneOn.isPaused()).isFalse();
    assertThat(goneOn.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void withTheRoomAdminMovingOnTheIntroWaitsAfterTheGreeting() {
    Room inIntro = intro(ShowAdvance.MANUAL);
    Instant end = inIntro.introEndsAt().orElseThrow();

    Room after = inIntro.withIntroEndedIfDue(end.plusSeconds(60)).room();

    assertThat(after.isInIntro()).isTrue();
    assertThat(after.waitsForTheRoomAdmin(end)).isTrue();
    assertThat(after.waitsForTheRoomAdmin(end.minusMillis(1))).isFalse();
  }

  @Test
  void theRoomAdminEndsTheIntroWithWeiter() {
    Room inIntro = intro(ShowAdvance.MANUAL);
    Instant end = inIntro.introEndsAt().orElseThrow();

    Room after = inIntro.resumedBy(ANNA, end.plusSeconds(5), BuzzForPointsRound::start).room();

    assertThat(after.isInIntro()).isFalse();
    assertThat(after.isPaused()).isFalse();
  }

  @Test
  void switchedToGoOnByItselfAfterTheGreetingTheIntroEnds() {
    Room inIntro = intro(ShowAdvance.MANUAL);
    Instant end = inIntro.introEndsAt().orElseThrow();

    Room after =
        inIntro
            .withShowAdvanceSetBy(ANNA, ShowAdvance.AUTOMATIC, end, BuzzForPointsRound::start)
            .room();

    assertThat(after.isInIntro()).isFalse();
  }

  private static Room firstRound(ShowAdvance advance) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .withShowAdvance(advance)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 20))
        .startedBy(ANNA, START, 7, TimeUpForPointsRound::start)
        .withNextRoundStartedBy(ANNA, START, TimeUpForPointsRound::start);
  }

  private static Room intro(ShowAdvance advance) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .withShowAdvance(advance)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, START, 7, BuzzForPointsRound::start, true);
  }
}
