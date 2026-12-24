package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Random;

/** The order in which the chains go round: the players of both teams spread evenly. */
final class PlayerCircle {

  private PlayerCircle() {}

  static List<Nickname> of(Map<Team, List<Nickname>> teams, long seed) {
    var random = new Random(seed);
    List<Place> places = new ArrayList<>();
    for (Team team : List.of(Team.RED, Team.BLUE)) {
      List<Nickname> players = new ArrayList<>(teams.getOrDefault(team, List.of()));
      Collections.shuffle(players, random);
      for (int index = 0; index < players.size(); index++) {
        places.add(new Place(players.get(index), (index + 0.5) / players.size()));
      }
    }
    return places.stream()
        .sorted(Comparator.comparingDouble(Place::share))
        .map(Place::player)
        .toList();
  }

  // Where a player stands as a share of the whole circle.
  private record Place(Nickname player, double share) {}
}
