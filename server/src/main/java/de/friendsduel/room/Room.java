package de.friendsduel.room;

import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.TeamView;
import java.util.Arrays;
import java.util.List;

public record Room(String code, List<Player> players) {

  public static Room openedBy(String code, Player opener) {
    return new Room(code, List.of(opener));
  }

  public RoomView viewFor(Player viewer) {
    return new RoomView(
        code,
        RoomPhase.LOBBY,
        Arrays.stream(Team.values()).map(team -> teamView(team, viewer)).toList());
  }

  private TeamView teamView(Team team, Player viewer) {
    return new TeamView(
        team,
        team.displayName(),
        players.stream()
            .filter(player -> player.team() == team)
            .map(player -> new PlayerView(player.nickname(), player.admin(), player.equals(viewer)))
            .toList());
  }
}
