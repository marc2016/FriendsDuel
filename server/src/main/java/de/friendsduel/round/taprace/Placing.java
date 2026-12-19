package de.friendsduel.round.taprace;

import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** Places, race points and winners from the lanes of a heat; pure functions. */
final class Placing {

  private Placing() {}

  /**
   * Finished lanes first, by the moment they finished, the rest by taps; equally fast or equally
   * far lanes share a place, and the next place is left out.
   */
  static List<Place> placesOf(List<Lane> lanes) {
    List<Lane> ordered = new ArrayList<>(lanes);
    ordered.sort(Placing.ORDER);
    List<Place> places = new ArrayList<>();
    for (int i = 0; i < ordered.size(); i++) {
      Lane lane = ordered.get(i);
      int place =
          i > 0 && ORDER.compare(ordered.get(i - 1), lane) == 0 ? places.get(i - 1).place() : i + 1;
      places.add(
          new Place(
              lane.owner(),
              lane.team(),
              place,
              lane.taps(),
              TapRaceRules.racePointsFor(place, lane.taps())));
    }
    return places;
  }

  private static final Comparator<Lane> ORDER =
      Comparator.comparing((Lane lane) -> !lane.finished())
          .thenComparing(
              lane -> lane.finished() ? Objects.requireNonNull(lane.finishedAt()) : Instant.MAX)
          .thenComparing(Comparator.comparingInt(Lane::taps).reversed());

  /** The current place of a lane by its taps during the race, finished lanes ahead by finish. */
  static int currentPlaceOf(List<Lane> lanes, Lane lane) {
    return 1 + (int) lanes.stream().filter(other -> ORDER.compare(other, lane) < 0).count();
  }

  /** In the relay: the teams of the first place, both on a draw. */
  static List<Team> heatWinners(List<Place> places) {
    return places.stream().filter(place -> place.place() == 1).map(Place::team).distinct().toList();
  }

  /**
   * Alone: the teams with the higher average of race points per player who is still in the round,
   * compared as fractions; both on a tie, none without players.
   */
  static List<Team> byAverage(Map<Team, List<Integer>> racePointsPerPlayer) {
    List<Team> withPlayers =
        racePointsPerPlayer.entrySet().stream()
            .filter(entry -> !entry.getValue().isEmpty())
            .map(Map.Entry::getKey)
            .sorted()
            .toList();
    if (withPlayers.size() < 2) {
      return withPlayers;
    }
    List<Integer> red = racePointsPerPlayer.get(Team.RED);
    List<Integer> blue = racePointsPerPlayer.get(Team.BLUE);
    long redSide = sum(red) * (long) blue.size();
    long blueSide = sum(blue) * (long) red.size();
    if (redSide == blueSide) {
      return List.of(Team.RED, Team.BLUE);
    }
    return List.of(redSide > blueSide ? Team.RED : Team.BLUE);
  }

  /** In the relay: the teams with the most heats won; both on a tie. */
  static List<Team> byHeatsWon(Map<Team, Integer> heatsWon) {
    int red = heatsWon.getOrDefault(Team.RED, 0);
    int blue = heatsWon.getOrDefault(Team.BLUE, 0);
    if (red == blue) {
      return List.of(Team.RED, Team.BLUE);
    }
    return List.of(red > blue ? Team.RED : Team.BLUE);
  }

  static long sum(List<Integer> values) {
    return values.stream().mapToLong(Integer::longValue).sum();
  }
}
