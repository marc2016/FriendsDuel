package de.friendsduel.round.pixelsnakes;

import de.friendsduel.round.pixelsnakes.StartPlaces.StartPlace;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * One step: turns, heads forward, crashes, moving on and growing, waiting snakes back, coins. All
 * crashes are checked against the same places, so nothing depends on the order of the players.
 */
final class Step {

  record Stepped(PixelSnakes state, List<Crash> crashes) {}

  private Step() {}

  static Stepped of(PixelSnakes state) {
    int width = state.width();
    int height = state.height();
    // 1. Take the first planned turn; the count of inputs starts again.
    List<Snake> turned = new ArrayList<>();
    for (Snake snake : state.snakes()) {
      boolean turns = snake.onField() && !snake.planned().isEmpty();
      turned.add(
          new Snake(
              snake.player(),
              snake.cells(),
              turns ? snake.planned().getFirst() : snake.direction(),
              turns
                  ? List.copyOf(snake.planned().subList(1, snake.planned().size()))
                  : snake.planned(),
              0,
              snake.home(),
              snake.waiting()));
    }
    // 2. Every head one place forward; -1 is outside.
    Map<Snake, Integer> heads = new HashMap<>();
    Set<Integer> coins = new HashSet<>(state.coins());
    Map<Snake, Boolean> grows = new HashMap<>();
    for (Snake snake : turned) {
      if (snake.onField()) {
        int head = forward(snake.cells().getFirst(), snake.direction(), width, height);
        heads.put(snake, head);
        grows.put(snake, head >= 0 && coins.contains(head));
      }
    }
    // 3. The places of the bodies after the step: a tail that moves on is free.
    Set<Integer> bodies = new HashSet<>();
    for (Snake snake : heads.keySet()) {
      List<Integer> cells = snake.cells();
      bodies.addAll(grows.get(snake) ? cells : cells.subList(0, cells.size() - 1));
    }
    List<Crash> crashes = new ArrayList<>();
    Set<Snake> crashed = new HashSet<>();
    for (Snake snake : turned) {
      Integer head = heads.get(snake);
      if (head == null) {
        continue;
      }
      String cause = null;
      if (head < 0) {
        cause = "wall";
      } else if (meetsAnotherHead(snake, head, heads)) {
        cause = "head";
      } else if (bodies.contains(head)) {
        cause = "snake";
      }
      if (cause != null) {
        crashed.add(snake);
        crashes.add(new Crash(snake.player(), cause, head));
      }
    }
    // 4. and 5. Crashed snakes leave the field; the others move on and eat their coin.
    List<Snake> moved = new ArrayList<>();
    for (Snake snake : turned) {
      if (!snake.onField()) {
        moved.add(snake);
      } else if (crashed.contains(snake)) {
        moved.add(
            new Snake(
                snake.player(),
                List.of(),
                snake.direction(),
                List.of(),
                0,
                snake.home(),
                PixelSnakesRules.WAIT_STEPS + 1));
      } else {
        int head = heads.get(snake);
        List<Integer> cells = new ArrayList<>();
        cells.add(head);
        List<Integer> old = snake.cells();
        cells.addAll(grows.get(snake) ? old : old.subList(0, old.size() - 1));
        if (grows.get(snake)) {
          coins.remove(head);
        }
        moved.add(
            new Snake(
                snake.player(),
                List.copyOf(cells),
                snake.direction(),
                snake.planned(),
                0,
                snake.home(),
                0));
      }
    }
    // 6. Waiting snakes count down and appear again at a free start place.
    List<StartPlace> places = StartPlaces.of(width, height);
    Set<Integer> taken = new HashSet<>();
    moved.stream().filter(Snake::onField).forEach(snake -> taken.addAll(snake.cells()));
    List<Snake> back = new ArrayList<>();
    for (Snake snake : moved) {
      if (snake.onField()) {
        back.add(snake);
        continue;
      }
      int waiting = snake.waiting() - 1;
      if (waiting > 0) {
        back.add(withWaiting(snake, waiting));
        continue;
      }
      Integer place = freePlace(snake.home(), places, taken, width);
      if (place == null) {
        back.add(withWaiting(snake, 1));
        continue;
      }
      StartPlace start = places.get(place);
      List<Integer> cells = start.cells(width);
      taken.addAll(cells);
      back.add(new Snake(snake.player(), cells, start.direction(), List.of(), 0, snake.home(), 0));
    }
    // 7. Fill up the coins.
    List<Integer> keptCoins = state.coins().stream().filter(coins::contains).toList();
    List<Integer> filled =
        Coins.filledUp(
            keptCoins, taken, state.coinsWanted(), width * height, state.seed(), state.step() + 1);
    return new Stepped(state.stepped(List.copyOf(back), filled), List.copyOf(crashes));
  }

  private static Snake withWaiting(Snake snake, int waiting) {
    return new Snake(
        snake.player(), List.of(), snake.direction(), List.of(), 0, snake.home(), waiting);
  }

  private static boolean meetsAnotherHead(Snake snake, int head, Map<Snake, Integer> heads) {
    for (Map.Entry<Snake, Integer> other : heads.entrySet()) {
      if (other.getKey() == snake) {
        continue;
      }
      int otherHead = other.getValue();
      boolean same = otherHead == head;
      boolean swapped =
          otherHead == snake.cells().getFirst() && head == other.getKey().cells().getFirst();
      if (same || swapped) {
        return true;
      }
    }
    return false;
  }

  /** The own start place if free, else the first free one in the fixed order, else none. */
  private static Integer freePlace(
      int home, List<StartPlace> places, Set<Integer> taken, int width) {
    if (isFree(places.get(home), taken, width)) {
      return home;
    }
    for (int place = 0; place < places.size(); place++) {
      if (isFree(places.get(place), taken, width)) {
        return place;
      }
    }
    return null;
  }

  private static boolean isFree(StartPlace place, Set<Integer> taken, int width) {
    return place.cellsAndAhead(width).stream().noneMatch(taken::contains);
  }

  /** The place one step on, or -1 outside the field. */
  static int forward(int place, Direction direction, int width, int height) {
    int column = place % width + direction.columns();
    int row = place / width + direction.rows();
    return column < 0 || column >= width || row < 0 || row >= height ? -1 : row * width + column;
  }
}
