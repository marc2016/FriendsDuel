package de.friendsduel.round.hideandseek;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Hiding;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Seeking;
import de.friendsduel.round.walking.StepAllowance;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class HideAndSeekBotTest {

  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final int ROUNDS = 30;

  private final HideAndSeekRoundType type = new HideAndSeekRoundType();

  /** With an even seed the red team hides first. */
  private HideAndSeek started(int inEachTeam, long seed) {
    return type.start(
        type.defaultSettings(),
        new RoundStart(
            Map.of(Team.RED, team("Rot", inEachTeam), Team.BLUE, team("Blau", inEachTeam)),
            START,
            seed));
  }

  private static List<Nickname> team(String name, int size) {
    return IntStream.range(0, size).mapToObj(n -> new Nickname(name + n)).toList();
  }

  /** Lets the bots of both teams play until the phase ends. */
  private HideAndSeek played(HideAndSeek before, BotLevel red, BotLevel blue) {
    HideAndSeek round = before;
    Class<?> phase = round.phase().getClass();
    while (round.phase().getClass() == phase) {
      for (Figure figure : round.figures()) {
        round = moved(round, figure.player(), figure.player().value().startsWith("R") ? red : blue);
      }
      if (round.phase().getClass() != phase) {
        return round;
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
    return round;
  }

  private HideAndSeek moved(HideAndSeek round, Nickname bot, BotLevel level) {
    Optional<BotMove> move = type.botMove(round, bot, level);
    if (move.isEmpty() || move.get().at().isAfter(round.now())) {
      return round;
    }
    return type.handle(
            round, new PlayerActed(bot, move.get().action(), move.get().input(), move.get().at()))
        .state();
  }

  private int foundOutOfNinety(BotLevel hiders, BotLevel seekers) {
    int found = 0;
    for (long seed = 0; seed < ROUNDS; seed++) {
      HideAndSeek round = started(3, seed * 2);
      round = played(played(round, hiders, seekers), hiders, seekers);
      found += round.found();
    }
    return found;
  }

  @Test
  void hidersReachAFreePlaceAwayFromTheStartInTime() {
    for (long seed = 0; seed < ROUNDS; seed++) {
      HideAndSeek round = started(2, seed * 2);
      HideAndSeek hidden = played(round, BotLevel.HARD, BotLevel.HARD);

      assertThat(hidden.phase()).isInstanceOf(Seeking.class);
      WorldPlace start = World.MAP.start();
      assertThat(hidden.hidden())
          .allSatisfy(figure -> {
            assertThat(figure.costume()).isNotNull();
            assertThat(Math.hypot(figure.walker().x() - start.x(), figure.walker().y() - start.y()))
                .isGreaterThan(140);
          });
    }
  }

  @Test
  void seekersWaitWhileTheOthersHide() {
    HideAndSeek round = started(1, 0).ticked();

    assertThat(round.phase()).isInstanceOf(Hiding.class);
    assertThat(type.botMove(round, new Nickname("Blau0"), BotLevel.HARD)).isEmpty();
    assertThat(type.botMove(round, new Nickname("Rot0"), BotLevel.HARD)).isPresent();
  }

  @Test
  void aBotTakesOneStepInEachTick() {
    HideAndSeek round = started(1, 0).ticked();
    Nickname bot = new Nickname("Rot0");

    HideAndSeek after = moved(round, bot, BotLevel.EASY);

    assertThat(after).isNotEqualTo(round);
    assertThat(type.botMove(after, bot, BotLevel.EASY)).isEmpty();
    assertThat(type.botMove(after.ticked(), bot, BotLevel.EASY)).isPresent();
  }

  @Test
  void aBotWithoutStepsLeftWaitsForTheNext() {
    Nickname bot = new Nickname("Rot0");
    HideAndSeek round = started(1, 0).ticked();
    Instant filled = round.now().plusSeconds(1);
    HideAndSeek tired =
        round.withFigure(
            bot,
            each ->
                new Figure(
                    bot,
                    each.seeks(),
                    each.walker(),
                    each.lookX(),
                    each.lookY(),
                    each.step(),
                    new StepAllowance(0.5, filled),
                    each.costume(),
                    each.movedAt(),
                    each.darkUntil(),
                    each.found()));

    assertThat(type.botMove(tired, bot, BotLevel.EASY).orElseThrow().at()).isAfter(filled);
  }

  @Test
  void betterSeekersFindMore() {
    int easy = foundOutOfNinety(BotLevel.MEDIUM, BotLevel.EASY);
    int medium = foundOutOfNinety(BotLevel.MEDIUM, BotLevel.MEDIUM);
    int hard = foundOutOfNinety(BotLevel.MEDIUM, BotLevel.HARD);

    System.out.printf("Found of 90: easy %d, medium %d, hard %d%n", easy, medium, hard);
    assertThat(easy).isBetween(5, medium - 1);
    assertThat(medium).isLessThan(hard);
  }

  @Test
  void betterHidersAreFoundLess() {
    int easy = foundOutOfNinety(BotLevel.EASY, BotLevel.MEDIUM);
    int hard = foundOutOfNinety(BotLevel.HARD, BotLevel.MEDIUM);

    System.out.printf("Found of 90: easy %d, hard %d%n", easy, hard);
    assertThat(hard).isPositive().isLessThan(easy);
  }

  @Test
  void askingEveryBotAfterEveryStepStaysFast() {
    HideAndSeek round = started(6, 0);
    List<Nickname> bots = Stream.concat(team("Rot", 6).stream(), team("Blau", 6).stream()).toList();
    round = played(round, BotLevel.HARD, BotLevel.HARD);
    long total = 0;
    int ticks = 0;
    while (round.phase() instanceof Seeking && type.wakeUpAt(round).isPresent()) {
      long started = System.nanoTime();
      round = type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).state();
      for (Nickname mover : bots) {
        round = moved(round, mover, BotLevel.EASY);
        for (Nickname asked : bots) {
          type.botMove(round, asked, BotLevel.EASY);
        }
      }
      ticks++;
      if (ticks > 100) {
        total += System.nanoTime() - started;
      }
    }

    Duration average = Duration.ofNanos(total / Math.max(1, ticks - 100));
    System.out.printf("Tick with 12 bots: average %s%n", average);
    assertThat(average).isLessThan(Duration.ofMillis(20));
  }
}
