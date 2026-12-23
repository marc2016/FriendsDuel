package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.Viewer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** A step of a full room stays far below the sixth of a second it has. */
class StepDurationTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  @Test
  void aStepWithTwelveSnakesAndAllViewsTakesFewMilliseconds() {
    List<Nickname> red = IntStream.range(0, 6).mapToObj(n -> new Nickname("Rot" + n)).toList();
    List<Nickname> blue = IntStream.range(0, 6).mapToObj(n -> new Nickname("Blau" + n)).toList();
    PixelSnakesRoundType type = new PixelSnakesRoundType();
    Instant start = Instant.parse("2026-12-19T20:00:00Z");
    PixelSnakes state =
        type.start(
            type.defaultSettings(),
            new RoundStart(Map.of(Team.RED, red, Team.BLUE, blue), start, 7));
    state = type.handle(state, new TimeUp(start.plusSeconds(3))).state();

    List<Viewer> viewers = new ArrayList<>();
    red.forEach(player -> viewers.add(new Viewer.Player(player, Team.RED)));
    blue.forEach(player -> viewers.add(new Viewer.Player(player, Team.BLUE)));
    viewers.add(new Viewer.Spectator());

    long slowest = 0;
    long total = 0;
    int steps = 0;
    for (int step = 0; step < 120; step++) {
      long started = System.nanoTime();
      state = type.handle(state, new WakeUp(type.wakeUpAt(state).orElseThrow())).state();
      String saved = JSON.writeValueAsString(state);
      for (Viewer viewer : viewers) {
        JSON.writeValueAsString(type.viewFor(state, viewer));
      }
      assertThat(saved).isNotEmpty();
      if (step >= 20) {
        long took = System.nanoTime() - started;
        slowest = Math.max(slowest, took);
        total += took;
        steps++;
      }
    }

    Duration average = Duration.ofNanos(total / steps);
    System.out.printf(
        "Step with 12 snakes and 13 views: average %s, slowest %s%n",
        average, Duration.ofNanos(slowest));
    assertThat(average).isLessThan(Duration.ofMillis(20));
  }

  @Test
  void aRoundOfTwoMinutesHasSevenHundredTwentySteps() {
    PixelSnakesRoundType type = new PixelSnakesRoundType();
    Instant start = Instant.parse("2026-12-19T20:00:00Z");
    PixelSnakes state =
        type.start(
            type.defaultSettings(),
            new RoundStart(
                Map.of(Team.RED, List.of(new Nickname("Anna")), Team.BLUE, List.of()), start, 7));
    state = type.handle(state, new TimeUp(start.plusSeconds(3))).state();

    int steps = 0;
    while (type.wakeUpAt(state).isPresent()) {
      state = type.handle(state, new WakeUp(type.wakeUpAt(state).orElseThrow())).state();
      steps++;
    }

    assertThat(steps).isEqualTo(720);
  }
}
