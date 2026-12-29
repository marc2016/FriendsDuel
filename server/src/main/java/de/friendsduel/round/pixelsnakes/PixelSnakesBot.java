package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * A bot looks around every few ticks, tries out some directions and takes the one that stays free
 * and leads to the nearest coin. The weaker the bot, the less often it looks, the less far it looks
 * ahead and the worse it aims.
 */
final class PixelSnakesBot {

  /** A medium bot looks around every so many ticks. */
  private static final double REACTION_TICKS = 5;

  private static final int[] TURNS = {0, -25, 25, -50, 50, -80, 80, -120, 120, 180};

  /** So many ticks ahead a bot looks that is sure to look out. */
  private static final int LOOKS_AHEAD_TICKS = 24;

  /** The chance that a bot with a spread of 1 looks only at the coin, not where it goes. */
  private static final double DREAMS = 0.8;

  /** The way per try out is checked only every so many ticks, which is about half a width. */
  private static final int CHECKED_EVERY = 3;

  private static final double KEEPS_AWAY = 13;

  /** So far a medium bot aims past the coin at most, in degrees. */
  private static final double AIMS_PAST = 90;

  private record Way(int angle, int freeTicks, double off) {}

  private PixelSnakesBot() {}

  static Optional<BotMove> moveOf(PixelSnakes state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Playing)) {
      return Optional.empty();
    }
    return state
        .snakeOf(bot)
        .filter(snake -> snake.inArena() && looksNow(state, snake, level))
        .map(snake -> wayOf(state, snake, level))
        .filter(way -> way.angle() != snakeAngle(state, bot))
        .map(
            way -> BotMove.suggest("steer " + (state.tick() + 1) + " " + way.angle(), state.now()));
  }

  private static int snakeAngle(PixelSnakes state, Nickname bot) {
    return state.snakeOf(bot).orElseThrow().wanted();
  }

  private static boolean looksNow(PixelSnakes state, Snake snake, BotLevel level) {
    int reaction = (int) Math.max(1, Math.round(REACTION_TICKS * level.slowness()));
    int turn = Math.floorMod(snake.player().value().hashCode(), reaction);
    return state.tick() % reaction == turn && snake.steeredFor() <= state.tick();
  }

  private static Way wayOf(PixelSnakes state, Snake snake, BotLevel level) {
    BotDice dice = BotDice.of(level, snake.player().value(), state.seed(), state.tick());
    int ahead =
        dice.chance(DREAMS * level.spread())
            ? 0
            : (int) Math.round(LOOKS_AHEAD_TICKS * level.hitChance());
    double past = (dice.fraction() * 2 - 1) * AIMS_PAST * level.spread();
    double toCoin = Math.toDegrees(snake.head().angleTo(targetOf(state, snake))) + past;
    List<Spot> obstacles = obstaclesNear(state, snake, ahead);
    List<Way> ways = new ArrayList<>();
    for (int turn : TURNS) {
      int angle = Math.floorMod((int) Math.round(toCoin) + turn, 360);
      ways.add(
          new Way(angle, freeTicks(snake, angle, ahead, obstacles, state.arena()), Math.abs(turn)));
    }
    return ways.stream()
        .min(Comparator.comparingInt((Way way) -> -way.freeTicks()).thenComparing(Way::off))
        .orElseThrow();
  }

  /** The nearest coin, where one behind the snake counts as farther away. */
  private static Spot targetOf(PixelSnakes state, Snake snake) {
    return state.coins().stream()
        .min(
            Comparator.comparingDouble(coin -> {
              double off = snake.head().angleTo(coin) - snake.heading();
              return snake.head().distanceTo(coin) + 25 * (1 - Math.cos(off));
            }))
        .orElseGet(() -> new Spot(state.arena().width() / 2.0, state.arena().height() / 2.0));
  }

  /** The opponents' bodies in reach, and where their heads will be soon. */
  private static List<Spot> obstaclesNear(PixelSnakes state, Snake snake, int ahead) {
    double reach = ahead * PixelSnakesRules.WAY_PER_TICK + KEEPS_AWAY;
    List<Spot> near = new ArrayList<>();
    for (Snake other : state.snakes()) {
      if (other.player().equals(snake.player())
          || state.areTeammates(snake.player(), other.player())
          || !other.inArena()) {
        continue;
      }
      for (int part = 0; part < other.trail().size(); part += CHECKED_EVERY) {
        near.add(other.trail().get(part));
      }
      for (int tick = CHECKED_EVERY; tick <= ahead / 2; tick += CHECKED_EVERY) {
        near.add(other.head().towards(other.heading(), tick * PixelSnakesRules.WAY_PER_TICK));
      }
    }
    return near.stream().filter(spot -> spot.distanceTo(snake.head()) < reach).toList();
  }

  private static int freeTicks(
      Snake snake, int angle, int ahead, List<Spot> obstacles, Arena arena) {
    Spot head = snake.head();
    double heading = snake.heading();
    for (int tick = 1; tick <= ahead; tick++) {
      heading = Snake.turned(heading, angle);
      head = head.towards(heading, PixelSnakesRules.WAY_PER_TICK);
      Spot at = head;
      if (tick % CHECKED_EVERY == 0
          && (!arena.holds(at, KEEPS_AWAY)
              || obstacles.stream().anyMatch(spot -> spot.distanceTo(at) < KEEPS_AWAY))) {
        return tick;
      }
    }
    return ahead + 1;
  }
}
