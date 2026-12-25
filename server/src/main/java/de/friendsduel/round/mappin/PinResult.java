package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPoint;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** The outcome of one place: every pin, closest first, and the points per team. */
record PinResult(List<ScoredPin> pins, List<Team> winners, Map<Team, Integer> points) {

  static final int BULLSEYE_KILOMETRES = 10;

  record ScoredPin(
      Nickname player,
      Team team,
      MapPoint point,
      int kilometres,
      boolean closest,
      boolean bullseye) {}

  /** The closest pin wins its team the points, a bullseye brings the bonus once per team. */
  static PinResult scored(
      MapPoint place, List<PlayerPin> pins, Map<Nickname, Team> teams, MapPinSettings settings) {
    int closest = pins.stream().mapToInt(pin -> pin.point().kilometresTo(place)).min().orElse(-1);
    List<ScoredPin> scored =
        pins.stream()
            .map(pin -> {
              int kilometres = pin.point().kilometresTo(place);
              return new ScoredPin(
                  pin.player(),
                  teams.get(pin.player()),
                  pin.point(),
                  kilometres,
                  kilometres == closest,
                  kilometres <= BULLSEYE_KILOMETRES);
            })
            .sorted(Comparator.comparingInt(ScoredPin::kilometres))
            .toList();
    List<Team> winners =
        Arrays.stream(Team.values())
            .filter(team -> scored.stream().anyMatch(pin -> pin.closest() && pin.team() == team))
            .toList();
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      boolean bullseye = scored.stream().anyMatch(pin -> pin.bullseye() && pin.team() == team);
      points.put(
          team,
          (winners.contains(team) ? settings.points() : 0)
              + (bullseye ? settings.bullseyeBonus() : 0));
    }
    return new PinResult(scored, winners, Map.copyOf(points));
  }
}
