package de.friendsduel.round.testround;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomChange;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TestRoundPlayTest {

  private static final SiteSettings SWITCHED_ON = TestSiteSettings.withTestRoundSwitchedOn();

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.parse("2026-11-28T20:00:00Z");

  private final RoundTypes roundTypes =
      new RoundTypes(List.of(new TestRoundType(SWITCHED_ON)), JsonMapper.builder().build());

  @Test
  void roundWhoseTimeIsNotYetUpGoesOn() {
    Room started = eveningOfAnnaAndBenStartedAt(START);

    Room later = started.withRoundTimeUpIfDue(START.plus(Duration.ofSeconds(19))).room();

    assertThat(later).isEqualTo(started);
    assertThat(later.phase()).isEqualTo(RoomPhase.ROUND);
  }

  @Test
  void roundWhoseTimeRunsOutWithoutABuzzBringsNoShowMoment() {
    Room started = eveningOfAnnaAndBenStartedAt(START);

    RoomChange timeUp = started.withRoundTimeUpIfDue(START.plus(Duration.ofSeconds(20)));

    assertThat(timeUp.room().phase()).isEqualTo(RoomPhase.RESULT);
    assertThat(timeUp.effects()).isEmpty();
  }

  @Test
  void theSameEventsWithTheSameSeedAlwaysLeadToTheSameFinalStanding() {
    Room firstEvening = playBenBuzzingThenAnnaBuzzingWithSeed(42);
    Room secondEvening = playBenBuzzingThenAnnaBuzzingWithSeed(42);

    assertThat(firstEvening.match().seed()).isEqualTo(42);
    assertThat(secondEvening).isEqualTo(firstEvening);
    assertThat(secondEvening.match().scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  private Room playBenBuzzingThenAnnaBuzzingWithSeed(long seed) {
    Room afterBen =
        eveningOfAnnaAndBenStartedAt(START, seed)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), START)
            .room();
    return afterBen.match().round().allows(ANNA, RoundAction.BUZZ)
        ? afterBen.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), START).room()
        : afterBen;
  }

  private Room eveningOfAnnaAndBenStartedAt(Instant start) {
    return eveningOfAnnaAndBenStartedAt(start, 7);
  }

  private Room eveningOfAnnaAndBenStartedAt(Instant start, long seed) {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "testRound", Map.of("points", 10))
        .startedBy(ANNA, start, seed, roundTypes)
        .withNextRoundStartedBy(ANNA, start, roundTypes);
  }
}
