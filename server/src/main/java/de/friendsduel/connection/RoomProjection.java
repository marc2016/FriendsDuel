package de.friendsduel.connection;

import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.Team;
import java.util.Arrays;

final class RoomProjection {

  private RoomProjection() {}

  static RoomView viewFor(Room room, Nickname viewer) {
    return new RoomView(
        room.code(),
        RoomPhase.LOBBY,
        Arrays.stream(Team.values()).map(team -> teamView(room, team, viewer)).toList());
  }

  private static TeamView teamView(Room room, Team team, Nickname viewer) {
    return new TeamView(
        team,
        team.displayName(),
        room.players().stream()
            .filter(player -> player.team() == team)
            .map(player ->
                new PlayerView(
                    player.nickname().value(),
                    player.admin(),
                    player.nickname().equals(viewer),
                    player.connected()))
            .toList());
  }
}
