package de.friendsduel.round.hideandseek;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** A tick of a full room stays far below the 50 milliseconds it has. */
class TickDurationTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  @Test
  void aTickWithTwelveWalkersTakesFewMilliseconds() {
    List<Nickname> red = IntStream.range(0, 6).mapToObj(n -> new Nickname("Rot" + n)).toList();
    List<Nickname> blue = IntStream.range(0, 6).mapToObj(n -> new Nickname("Blau" + n)).toList();
    HideAndSeekRoundType type = new HideAndSeekRoundType();
    Instant start = Instant.parse("2026-12-24T20:00:00Z");
    HideAndSeek state =
        type.start(
            type.defaultSettings(),
            new RoundStart(Map.of(Team.RED, red, Team.BLUE, blue), start, 7));
    state = type.handle(state, new TimeUp(start.plusSeconds(30))).state();

    long total = 0;
    int ticks = 400;
    for (int tick = 1; tick <= ticks; tick++) {
      int number = tick;
      long started = System.nanoTime();
      for (Nickname player : Stream.concat(red.stream(), blue.stream()).toList()) {
        RoundInput input =
            new RoundInput(
                "walk 1 " + number + " " + (number % 80 < 40 ? 100 : -100) + " 30", null);
        state =
            type.handle(state, new PlayerActed(player, RoundAction.SUGGEST, input, state.now()))
                .state();
      }
      RoundStep<HideAndSeek> step =
          type.handle(state, new WakeUp(type.wakeUpAt(state).orElseThrow()));
      state = step.state();
      for (int device = 0; device < 13; device++) {
        step.effects()
            .forEach(effect -> assertThat(JSON.writeValueAsString(effect.content())).isNotEmpty());
      }
      if (tick > 100) {
        total += System.nanoTime() - started;
      }
    }

    Duration average = Duration.ofNanos(total / (ticks - 100));
    System.out.printf("Tick with 12 walkers and 13 devices: average %s%n", average);
    assertThat(average).isLessThan(Duration.ofMillis(20));
  }
}
