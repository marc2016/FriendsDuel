package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Which field a player builds on and which field his monsters go to. With team fields every player
 * builds on the field of his team and attacks the field of the other team. With a field per player,
 * the player at place {@code i} of his team attacks the player at place {@code i mod n} of the
 * other team. Removed players count no more.
 */
final class Opponents {

  record Assignment(String field, Optional<String> opponentField) {}

  private Opponents() {}

  static List<Nickname> active(Map<Team, List<Nickname>> teams, Set<Nickname> removed, Team team) {
    return teams.getOrDefault(team, List.of()).stream()
        .filter(player -> !removed.contains(player))
        .toList();
  }

  static Optional<Assignment> of(
      boolean teamFields, Map<Team, List<Nickname>> teams, Set<Nickname> removed, Nickname player) {
    Optional<Team> ownTeam =
        teams.entrySet().stream()
            .filter(entry -> entry.getValue().contains(player))
            .map(Map.Entry::getKey)
            .findFirst();
    if (ownTeam.isEmpty() || removed.contains(player)) {
      return Optional.empty();
    }
    Team team = ownTeam.get();
    Team other = team == Team.RED ? Team.BLUE : Team.RED;
    List<Nickname> opponents = active(teams, removed, other);
    if (teamFields) {
      return Optional.of(
          new Assignment(
              Field.teamFieldId(team),
              opponents.isEmpty() ? Optional.empty() : Optional.of(Field.teamFieldId(other))));
    }
    int index = active(teams, removed, team).indexOf(player);
    return Optional.of(
        new Assignment(
            Field.playerFieldId(player),
            opponents.isEmpty()
                ? Optional.empty()
                : Optional.of(Field.playerFieldId(opponents.get(index % opponents.size())))));
  }
}
