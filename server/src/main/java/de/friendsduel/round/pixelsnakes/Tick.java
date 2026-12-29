package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * One tick: all snakes move on, then crashes, coins, and waiting snakes back. All crashes are
 * checked against the same places, so nothing depends on the order of the players.
 */
final class Tick {

  record Ticked(PixelSnakes state, List<Crash> crashes) {}

  private Tick() {}

  static Ticked of(PixelSnakes state) {
    int tick = state.tick() + 1;
    Arena arena = state.arena();
    List<Snake> moved =
        state.snakes().stream()
            .map(snake -> snake.steeringAt(tick))
            .map(snake -> snake.inArena() ? snake.moved() : snake.waiting(snake.waiting() - 1))
            .toList();
    // A snake that has just stopped waiting has no body yet.
    List<Snake> playing = moved.stream().filter(snake -> !snake.trail().isEmpty()).toList();
    Map<Nickname, Crash> crashes =
        playing.stream()
            .flatMap(snake -> crashOf(snake, playing, state).stream())
            .collect(Collectors.toMap(Crash::player, crash -> crash));
    List<Snake> safe =
        playing.stream().filter(snake -> !crashes.containsKey(snake.player())).toList();
    Map<Nickname, Integer> eaten = new HashMap<>();
    List<Spot> left = new ArrayList<>();
    for (Spot coin : state.coins()) {
      eaterOf(coin, safe)
          .ifPresentOrElse(
              snake -> eaten.merge(snake.player(), 1, Integer::sum), () -> left.add(coin));
    }
    List<Snake> after = new ArrayList<>();
    List<Snake> present = new ArrayList<>(safe);
    for (Snake snake : moved) {
      Snake next;
      if (crashes.containsKey(snake.player())) {
        next = snake.waiting(PixelSnakesRules.WAIT_TICKS);
      } else if (snake.inArena() && snake.trail().isEmpty()) {
        next = snake.backAt(StartPlaces.freest(arena, present));
        present.add(next);
      } else {
        next = snake.longer(eaten.getOrDefault(snake.player(), 0));
      }
      after.add(next);
    }
    List<Spot> coins =
        Coins.filledUp(
            left.size() == state.coins().size() ? state.coins() : List.copyOf(left),
            after,
            state.coinsWanted(),
            arena,
            state.seed(),
            tick);
    return new Ticked(
        state.after(tick, List.copyOf(after), coins),
        state.snakes().stream()
            .map(snake -> crashes.get(snake.player()))
            .filter(crash -> crash != null)
            .toList());
  }

  /** A snake may cross itself and its teammates, but neither a wall nor an opponent. */
  private static Optional<Crash> crashOf(Snake snake, List<Snake> playing, PixelSnakes state) {
    Spot head = snake.head();
    if (!state.arena().holds(head, PixelSnakesRules.HALF_WIDTH)) {
      return Optional.of(new Crash(snake.player(), Crash.Cause.WALL, head));
    }
    for (Snake other : playing) {
      if (other == snake || state.areTeammates(snake.player(), other.player())) {
        continue;
      }
      if (isInFront(snake, other.head())) {
        return Optional.of(new Crash(snake.player(), Crash.Cause.HEAD, head));
      }
      if (other.trail().stream().anyMatch(body -> isInFront(snake, body))) {
        return Optional.of(new Crash(snake.player(), Crash.Cause.SNAKE, head));
      }
    }
    return Optional.empty();
  }

  /**
   * Whether the head runs into this part of another snake. What only touches it from the side does
   * not count, so that the one that is hit goes on.
   */
  private static boolean isInFront(Snake snake, Spot body) {
    Spot head = snake.head();
    double distance = head.distanceTo(body);
    return distance < PixelSnakesRules.CRASH_DISTANCE
        && Math.cos(head.angleTo(body) - snake.heading()) > PixelSnakesRules.IN_FRONT;
  }

  private static Optional<Snake> eaterOf(Spot coin, List<Snake> snakes) {
    return snakes.stream()
        .filter(snake -> snake.head().distanceTo(coin) < PixelSnakesRules.COIN_DISTANCE)
        .min(Comparator.comparingDouble(snake -> snake.head().distanceTo(coin)));
  }
}
