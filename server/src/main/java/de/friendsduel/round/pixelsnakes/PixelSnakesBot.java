package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;

/**
 * A bot looks once in every step where to go: not into a dead end, not where another head could
 * come, and the shortest way to a coin. A weak bot sleeps through a step now and then and does not
 * look out for dead ends and heads.
 */
final class PixelSnakesBot {

  private static final int LOOKS_AFTER_MILLIS = 30;
  private static final int LOOKS_WITHIN_MILLIS = 70;
  private static final double SLEEPS = 0.5;

  /** Right before an obstacle even a weak bot is mostly awake. */
  private static final double CRASHES = 0.2;

  /**
   * What a turn leads to.
   *
   * @param room the free places in reach, counted up to the length of the snake
   * @param toCoin the steps to the nearest coin, very many without one in reach
   */
  private record Way(Direction direction, int room, boolean headMayCome, int toCoin) {}

  private PixelSnakesBot() {}

  static Optional<BotMove> moveOf(PixelSnakes state, Nickname bot, BotLevel level) {
    Instant since = state.playingSince();
    Optional<Snake> found = state.snakeOf(bot);
    if (!(state.phase() instanceof Playing) || since == null || found.isEmpty()) {
      return Optional.empty();
    }
    Snake snake = found.get();
    if (!snake.onField() || !snake.planned().isEmpty() || snake.inputs() > 0) {
      return Optional.empty();
    }
    Instant step = since.plus(PixelSnakesRules.stepAfterStart(state.step()));
    var dice = BotDice.of(level, bot.value(), step);
    if (dice.chance((1 - level.hitChance()) * (isBlockedAhead(state, snake) ? CRASHES : SLEEPS))) {
      return Optional.empty();
    }
    boolean careful = dice.hits();
    Instant at =
        step.plusMillis(LOOKS_AFTER_MILLIS + (int) (dice.fraction() * LOOKS_WITHIN_MILLIS));
    return bestOf(state, snake, careful)
        .filter(direction -> direction != snake.direction())
        .map(direction -> BotMove.suggest(direction.name().toLowerCase(Locale.ROOT), at));
  }

  private static boolean isBlockedAhead(PixelSnakes state, Snake snake) {
    int ahead = forward(state, snake.cells().getFirst(), snake.direction());
    return ahead < 0 || state.snakes().stream().anyMatch(other -> other.cells().contains(ahead));
  }

  private static Optional<Direction> bestOf(PixelSnakes state, Snake snake, boolean careful) {
    Set<Integer> taken = new HashSet<>();
    Set<Integer> nextToHeads = new HashSet<>();
    for (Snake each : state.snakes()) {
      if (!each.onField()) {
        continue;
      }
      // The tail moves on with the next step.
      taken.addAll(each.cells().subList(0, each.cells().size() - 1));
      if (each != snake) {
        for (Direction direction : Direction.values()) {
          nextToHeads.add(forward(state, each.cells().getFirst(), direction));
        }
      }
    }
    int head = snake.cells().getFirst();
    Comparator<Way> shortest =
        Comparator.comparingInt(Way::toCoin)
            .thenComparing(way -> way.direction() != snake.direction());
    Comparator<Way> safest =
        Comparator.comparingInt((Way way) -> -way.room())
            .thenComparing(Way::headMayCome)
            .thenComparing(shortest);
    return Arrays.stream(Direction.values())
        .filter(direction -> direction != snake.direction().opposite())
        .filter(direction -> isFree(forward(state, head, direction), taken))
        .map(direction -> {
          int place = forward(state, head, direction);
          return wayFrom(
              state, direction, place, taken, nextToHeads.contains(place), snake.length());
        })
        .min(careful ? safest : shortest)
        .map(Way::direction);
  }

  private static Way wayFrom(
      PixelSnakes state,
      Direction direction,
      int from,
      Set<Integer> taken,
      boolean headMayCome,
      int length) {
    Set<Integer> coins = Set.copyOf(state.coins());
    int[] steps = new int[state.width() * state.height()];
    Arrays.fill(steps, -1);
    steps[from] = 0;
    Queue<Integer> open = new ArrayDeque<>(List.of(from));
    int room = 0;
    int toCoin = Integer.MAX_VALUE;
    while (!open.isEmpty() && (room < length || toCoin == Integer.MAX_VALUE)) {
      int place = open.remove();
      room++;
      if (coins.contains(place)) {
        toCoin = Math.min(toCoin, steps[place]);
      }
      for (Direction next : Direction.values()) {
        int neighbour = forward(state, place, next);
        if (isFree(neighbour, taken) && steps[neighbour] < 0) {
          steps[neighbour] = steps[place] + 1;
          open.add(neighbour);
        }
      }
    }
    return new Way(direction, Math.min(room, length), headMayCome, toCoin);
  }

  private static boolean isFree(int place, Set<Integer> taken) {
    return place >= 0 && !taken.contains(place);
  }

  private static int forward(PixelSnakes state, int place, Direction direction) {
    return Step.forward(place, direction, state.width(), state.height());
  }
}
