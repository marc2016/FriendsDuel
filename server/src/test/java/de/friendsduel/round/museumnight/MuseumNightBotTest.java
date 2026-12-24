package de.friendsduel.round.museumnight;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.museumnight.MuseumNightPhase.Playing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class MuseumNightBotTest {

  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final int HALVES = 24;

  private final MuseumNightRoundType type = new MuseumNightRoundType();

  /** With an even seed the red team sneaks first. */
  private MuseumNight playing(int sneakers, int watchers, long seed) {
    MuseumNight round =
        type.start(
            type.defaultSettings(),
            new RoundStart(
                Map.of(Team.RED, team("Rot", sneakers), Team.BLUE, team("Blau", watchers)),
                START,
                seed * 2));
    return type.handle(round, new TimeUp(START.plusSeconds(5))).state();
  }

  private static List<Nickname> team(String name, int size) {
    return IntStream.range(0, size).mapToObj(n -> new Nickname(name + n)).toList();
  }

  private MuseumNight moved(MuseumNight round, Nickname bot, BotLevel level) {
    Optional<BotMove> move = type.botMove(round, bot, level);
    if (move.isEmpty() || move.get().at().isAfter(round.now())) {
      return round;
    }
    MuseumNight after =
        type.handle(
                round,
                new PlayerActed(bot, move.get().action(), move.get().input(), move.get().at()))
            .state();
    // The platform would ask again at once, for ever.
    assertThat(after).as(move.get().input().text()).isNotEqualTo(round);
    return after;
  }

  /** The part of the pictures that bots bring out over many halves. */
  private double broughtOut(int sneakers, int watchers, BotLevel red, BotLevel blue) {
    return IntStream.range(0, HALVES)
        .parallel()
        .mapToDouble(seed -> {
          MuseumNight round = playing(sneakers, watchers, seed);
          while (round.phase() instanceof Playing) {
            for (Nickname bot : team("Rot", sneakers)) {
              round = moved(round, bot, red);
            }
            for (Nickname bot : team("Blau", watchers)) {
              round = moved(round, bot, blue);
            }
            Optional<Instant> tick = type.wakeUpAt(round);
            round =
                type.handle(
                        round,
                        tick.isPresent()
                            ? new WakeUp(tick.get())
                            : new TimeUp(type.timeLimit(round).orElseThrow().end()))
                    .state();
          }
          return (double) round.broughtOut() / round.pictures().size();
        })
        .average()
        .orElseThrow();
  }

  @ParameterizedTest
  @CsvSource({"1, 1", "2, 2", "3, 3", "6, 6", "3, 2", "2, 3"})
  void neitherSideHasItEasy(int sneakers, int watchers) {
    double part = broughtOut(sneakers, watchers, BotLevel.MEDIUM, BotLevel.MEDIUM);

    System.out.printf("%d against %d: %.0f %% out%n", sneakers, watchers, part * 100);
    assertThat(part).isBetween(0.25, 0.8);
  }

  @Test
  void betterSneakersBringOutMoreAndBetterGuardsLetOutLess() {
    double easySneakers = broughtOut(2, 2, BotLevel.EASY, BotLevel.MEDIUM);
    double hardSneakers = broughtOut(2, 2, BotLevel.HARD, BotLevel.MEDIUM);
    double easyGuards = broughtOut(2, 2, BotLevel.MEDIUM, BotLevel.EASY);
    double hardGuards = broughtOut(2, 2, BotLevel.MEDIUM, BotLevel.HARD);

    System.out.printf(
        "Sneakers easy %.2f hard %.2f, guards easy %.2f hard %.2f%n",
        easySneakers, hardSneakers, easyGuards, hardGuards);
    assertThat(hardSneakers).isGreaterThan(easySneakers);
    assertThat(hardGuards).isLessThan(easyGuards);
  }

  @Test
  void askingEveryBotAfterEveryStepStaysFast() {
    MuseumNight round = playing(6, 6, 1);
    List<Nickname> bots = Stream.concat(team("Rot", 6).stream(), team("Blau", 6).stream()).toList();
    long total = 0;
    int ticks = 0;
    while (ticks < 500 && round.phase() instanceof Playing) {
      long started = System.nanoTime();
      round = type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).state();
      for (Nickname mover : bots) {
        round = moved(round, mover, BotLevel.MEDIUM);
        for (Nickname asked : bots) {
          type.botMove(round, asked, BotLevel.MEDIUM);
        }
      }
      ticks++;
      if (ticks > 100) {
        total += System.nanoTime() - started;
      }
    }

    Duration average = Duration.ofNanos(total / (ticks - 100));
    System.out.printf("Tick with 12 bots: average %s%n", average);
    assertThat(average).isLessThan(Duration.ofMillis(20));
  }
}
