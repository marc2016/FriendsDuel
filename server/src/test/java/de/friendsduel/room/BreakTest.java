package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

class BreakTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.parse("2026-12-23T20:00:00Z");
  private static final Instant RESUMED = START.plusSeconds(60);
  private static final Duration WAY_BACK = Duration.ofSeconds(3);
  private static final Instant BACK = RESUMED.plus(WAY_BACK);

  @Test
  void aBreakLastsUntilTheRoomAdminEndsIt() {
    Room inBreak = round().pausedBy(ANNA, START);

    assertThat(inBreak.isInBreak()).isTrue();
    assertThat(inBreak.breakEndsAt()).isEmpty();
    assertThat(inBreak.withBreakEndedIfDue(RESUMED, TimeUpForPointsRound::start).room().isPaused())
        .isTrue();
  }

  @Test
  void onceTheRoomAdminEndsTheBreakAllTimeStandsStillUntilEveryoneIsBack() {
    Room onTheWay = resumed(round().pausedBy(ANNA, START));

    assertThat(onTheWay.isPaused()).isTrue();
    assertThat(onTheWay.breakEndsAt()).contains(BACK);
    assertThat(ended(onTheWay, BACK.minusMillis(1)).isPaused()).isTrue();
    Room back = ended(onTheWay, BACK);
    assertThat(back.isPaused()).isFalse();
    assertThat(back.roundDeadline()).contains(BACK.plus(TimeUpForPointsRound.TIME_LIMIT));
  }

  @Test
  void endingTheBreakASecondTimeChangesNothing() {
    Room onTheWay = resumed(round().pausedBy(ANNA, START));

    Room again =
        onTheWay
            .resumedBy(ANNA, RESUMED.plusSeconds(1), TimeUpForPointsRound::start, WAY_BACK)
            .room();

    assertThat(again.breakEndsAt()).contains(BACK);
  }

  @Test
  void onlyTheRoomAdminEndsTheBreak() {
    Room inBreak = round().pausedBy(ANNA, START);

    assertThatThrownBy(() -> inBreak.resumedBy(BEN, RESUMED, TimeUpForPointsRound::start, WAY_BACK))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void aTeamThatWasMissingWhenTheBreakEndedIsNotWaitedFor() {
    Room onTheWay = resumed(round().withPlayerAway(BEN, START));

    assertThat(ended(onTheWay, BACK).isPaused()).isFalse();
  }

  @Test
  void aTeamLostOnTheWayBackPausesTheEveningAgain() {
    Room onTheWay = resumed(round().pausedBy(ANNA, START));

    Room back = ended(onTheWay.withPlayerAway(BEN, RESUMED.plusSeconds(1)), BACK);

    assertThat(back.isPaused()).isTrue();
    assertThat(back.match().pauses().isForMissingTeam()).isTrue();
    assertThat(back.breakEndsAt()).isEmpty();
  }

  @Test
  void theIntroEndsWithoutAWayBack() {
    Room inIntro = evening().startedBy(ANNA, START, 7, TimeUpForPointsRound::start, true);

    assertThat(inIntro.isInBreak()).isFalse();
    assertThat(resumed(inIntro).isPaused()).isFalse();
  }

  private static Room resumed(Room room) {
    return room.resumedBy(ANNA, RESUMED, TimeUpForPointsRound::start, WAY_BACK).room();
  }

  private static Room ended(Room room, Instant now) {
    return room.withBreakEndedIfDue(now, TimeUpForPointsRound::start).room();
  }

  private static Room round() {
    return evening()
        .startedBy(ANNA, START, 7, TimeUpForPointsRound::start)
        .withNextRoundStartedBy(ANNA, START, TimeUpForPointsRound::start);
  }

  private static Room evening() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "timeUpForPoints", Map.of("points", 10));
  }
}
