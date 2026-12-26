package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ShowPace;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class ShowPaceTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.EPOCH;
  private static final Duration READING = Duration.ofSeconds(4);
  private static final Duration STANDINGS = Duration.ofSeconds(5);
  private static final Instant READ = START.plus(READING);
  private static final Instant RESULT_ENDS = START.plus(TimeUpForPointsRound.TIME_LIMIT);

  // ---- Reading a new question.

  @Test
  void aNewQuestionIsReadBeforeItsTimeRuns() {
    Room reading = inReading();

    assertThat(reading.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(reading.isInReading()).isTrue();
    assertThat(reading.isInBreak()).isFalse();
    assertThat(reading.readingEndsAt()).contains(READ);
    assertThat(reading.withReadingEndedIfDue(READ.minusMillis(1), TimeUpForPointsRound::start))
        .isEqualTo(RoomChange.withoutEffects(reading));
  }

  @Test
  void onceItIsReadTheQuestionHasItsFullTime() {
    Room asked = inReading().withReadingEndedIfDue(READ, TimeUpForPointsRound::start).room();

    assertThat(asked.isPaused()).isFalse();
    assertThat(asked.roundDeadline()).contains(READ.plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void whileItIsReadNobodyMayAnswer() {
    Room reading = inReading();

    assertThat(reading.allows(ANNA, RoundAction.ANSWER)).isFalse();
    assertThatThrownBy(() ->
            reading.withRoundActionBy(
                ANNA, RoundAction.ANSWER, new RoundInput("7", null, null), START))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void aQuestionAlreadyReadIsNotReadAgainAfterAnotherChange() {
    Room asked = inReading().withReadingEndedIfDue(READ, TimeUpForPointsRound::start).room();

    assertThat(asked.withReadingTimeSince(inReading(), READ, READING)).isSameAs(asked);
    assertThat(asked.withReadingTimeSince(asked, READ, READING)).isSameAs(asked);
  }

  @Test
  void withoutReadingTimeTheTimeRunsAtOnce() {
    Room started = started(ShowAdvance.AUTOMATIC);

    assertThat(started.withReadingTimeSince(announced(), START, Duration.ZERO)).isSameAs(started);
  }

  @Test
  void pausedWhileItIsReadTheQuestionIsReadAnewAfterTheBreak() {
    Room paused = inReading().pausedBy(ANNA, START.plusSeconds(2));
    Instant back = START.plusSeconds(60);

    assertThat(paused.isInBreak()).isTrue();
    assertThat(paused.readingEndsAt()).isEmpty();

    Room resumed = paused.resumedBy(ANNA, back, TimeUpForPointsRound::start).room();
    Room reading = resumed.withReadingTimeSince(paused, back, READING);

    assertThat(reading.readingEndsAt()).contains(back.plus(READING));
    assertThat(
            reading
                .withReadingEndedIfDue(back.plus(READING), TimeUpForPointsRound::start)
                .room()
                .roundDeadline())
        .contains(back.plus(READING).plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void pausedLaterTheQuestionGoesOnWhereItWas() {
    Room asked = inReading().withReadingEndedIfDue(READ, TimeUpForPointsRound::start).room();
    Room paused = asked.pausedBy(ANNA, READ.plusSeconds(3));
    Instant back = READ.plusSeconds(60);

    Room resumed = paused.resumedBy(ANNA, back, TimeUpForPointsRound::start).room();

    assertThat(resumed.withReadingTimeSince(paused, back, READING)).isSameAs(resumed);
  }

  @Test
  void skippingTheRoundWhileItsQuestionIsReadEndsTheReading() {
    Room skipped = inReading().withRoundSkippedBy(ANNA, START.plusSeconds(1));

    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(skipped.isPaused()).isFalse();
  }

  @Test
  void aTeamLostWhileTheQuestionIsReadPausesTheEveningAfterwards() {
    Room lost = inReading().withPlayerAway(BEN, START.plusSeconds(1));

    Room afterwards = lost.withReadingEndedIfDue(READ, TimeUpForPointsRound::start).room();

    assertThat(afterwards.isInBreak()).isTrue();
    assertThat(afterwards.match().pauses().isForMissingTeam()).isTrue();
  }

  // ---- The standings after a result, in a show that goes on by itself.

  @Test
  void goingOnByItselfTheShowStaysWithTheStandingsForAMoment() {
    Room held = inStandings();

    assertThat(held.isInStandings()).isTrue();
    assertThat(held.isInBreak()).isFalse();
    assertThat(held.waitsForTheRoomAdmin(RESULT_ENDS)).isFalse();
    assertThat(held.standingsEndAt()).contains(RESULT_ENDS.plus(STANDINGS));
    assertThat(held.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void afterThatMomentWhatWasDueHappens() {
    Room over =
        inStandings()
            .withStandingsEndedIfDue(RESULT_ENDS.plus(STANDINGS), TimeUpForPointsRound::start)
            .room();

    assertThat(over.isPaused()).isFalse();
    assertThat(over.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(over.match().scores()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void beforeThatMomentIsOverTheShowStays() {
    Room held = inStandings();

    assertThat(
            held.withStandingsEndedIfDue(
                    RESULT_ENDS.plus(STANDINGS).minusMillis(1), TimeUpForPointsRound::start)
                .room())
        .isSameAs(held);
  }

  @Test
  void withTheRoomAdminMovingOnTheStandingsHaveNoEnd() {
    Room held = started(ShowAdvance.MANUAL).withRoundTimeUpIfDue(RESULT_ENDS, STANDINGS).room();

    assertThat(held.isInStandings()).isTrue();
    assertThat(held.standingsEndAt()).isEqualTo(Optional.empty());
    assertThat(held.waitsForTheRoomAdmin(RESULT_ENDS)).isTrue();
  }

  @Test
  void theRoomAdminCanPauseDuringTheStandings() {
    Room paused = inStandings().pausedBy(ANNA, RESULT_ENDS.plusSeconds(1));

    assertThat(paused.isInBreak()).isTrue();
    assertThat(paused.standingsEndAt()).isEmpty();
    assertThatThrownBy(() -> paused.pausedBy(ANNA, RESULT_ENDS.plusSeconds(2)))
        .isInstanceOf(RejectionException.class);
  }

  // ---- The suspense before a result.

  @Test
  void theSuspenseLastsOneAndAHalfSecondsForEachAnswerAndSixAtMost() {
    var pace = new ShowPace(READING, Duration.ofSeconds(6), STANDINGS);

    assertThat(pace.suspenseFor(0)).isEqualTo(Duration.ZERO);
    assertThat(pace.suspenseFor(2)).isEqualTo(Duration.ofSeconds(3));
    assertThat(pace.suspenseFor(4)).isEqualTo(Duration.ofSeconds(6));
    assertThat(pace.suspenseFor(10)).isEqualTo(Duration.ofSeconds(6));
    assertThat(ShowPace.NONE.suspenseFor(4)).isEqualTo(Duration.ZERO);
  }

  private static Room inStandings() {
    return started(ShowAdvance.AUTOMATIC).withRoundTimeUpIfDue(RESULT_ENDS, STANDINGS).room();
  }

  private static Room inReading() {
    return started(ShowAdvance.AUTOMATIC).withReadingTimeSince(announced(), START, READING);
  }

  private static Room announced() {
    return announced(ShowAdvance.AUTOMATIC);
  }

  private static Room announced(ShowAdvance advance) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .withShowAdvance(advance)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10))
        .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 20))
        .startedBy(ANNA, START, 7, TimeUpForPointsRound::start);
  }

  private static Room started(ShowAdvance advance) {
    return announced(advance).withNextRoundStartedBy(ANNA, START, TimeUpForPointsRound::start);
  }
}
