package de.friendsduel.round.whoami;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;
import java.util.stream.IntStream;

final class TurnOrder {

  private TurnOrder() {}

  static List<Nickname> of(Map<Team, List<Nickname>> teams) {
    List<Nickname> red = teams.getOrDefault(Team.RED, List.of());
    List<Nickname> blue = teams.getOrDefault(Team.BLUE, List.of());
    List<Nickname> order = new ArrayList<>();
    for (int place = 0; place < Math.max(red.size(), blue.size()); place++) {
      if (place < red.size()) {
        order.add(red.get(place));
      }
      if (place < blue.size()) {
        order.add(blue.get(place));
      }
    }
    return List.copyOf(order);
  }

  static Optional<Nickname> next(List<Nickname> order, Nickname current, Predicate<Nickname> open) {
    int position = order.indexOf(current);
    return IntStream.rangeClosed(1, order.size())
        .mapToObj(step -> order.get((position + step) % order.size()))
        .filter(open)
        .findFirst();
  }
}
