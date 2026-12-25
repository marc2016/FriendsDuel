package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.pixelsnakes.Snake.StartPlace;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

/** Where snakes start: evenly on an oval around the middle, all going round it clockwise. */
final class StartPlaces {

  private static final double PART_OF_WIDTH = 0.36;
  private static final double PART_OF_HEIGHT = 0.34;
  private static final int PLACES_AFTER_A_CRASH = 12;

  /** So far ahead a snake should have nobody in its way when it comes back. */
  private static final double AHEAD = 60;

  private StartPlaces() {}

  static List<StartPlace> of(Arena arena, int count) {
    return IntStream.range(0, count)
        .mapToObj(number -> {
          double angle = 2 * Math.PI * number / count;
          double byX = arena.width() * PART_OF_WIDTH;
          double byY = arena.height() * PART_OF_HEIGHT;
          Spot head =
              Spot.rounded(
                  arena.width() / 2.0 + Math.cos(angle) * byX,
                  arena.height() / 2.0 + Math.sin(angle) * byY);
          double heading = Math.atan2(Math.cos(angle) * byY, -Math.sin(angle) * byX);
          return new StartPlace(head, Math.round(heading * 1000) / 1000.0);
        })
        .toList();
  }

  /** The start place that is farthest away from all the snakes in the arena. */
  static StartPlace freest(Arena arena, List<Snake> snakes) {
    List<Spot> bodies = snakes.stream().flatMap(snake -> snake.trail().stream()).toList();
    return of(arena, PLACES_AFTER_A_CRASH).stream()
        .max(Comparator.comparingDouble(place -> room(place, bodies)))
        .orElseThrow();
  }

  private static double room(StartPlace place, List<Spot> bodies) {
    Spot ahead = place.head().towards(place.heading(), AHEAD);
    return bodies.stream()
        .mapToDouble(body -> Math.min(body.distanceTo(place.head()), body.distanceTo(ahead)))
        .min()
        .orElse(Double.MAX_VALUE);
  }

  /**
   * The players in the order they get the start places: first of red, first of blue, second of red
   * and so on, then the rest of the larger team.
   */
  static List<Nickname> order(Map<Team, List<Nickname>> teams) {
    List<Nickname> red = teams.getOrDefault(Team.RED, List.of());
    List<Nickname> blue = teams.getOrDefault(Team.BLUE, List.of());
    List<Nickname> order = new ArrayList<>();
    for (int index = 0; index < Math.max(red.size(), blue.size()); index++) {
      if (index < red.size()) {
        order.add(red.get(index));
      }
      if (index < blue.size()) {
        order.add(blue.get(index));
      }
    }
    return List.copyOf(order);
  }
}
