package de.friendsduel.connection;

import de.friendsduel.protocol.MatchView;
import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.PlaylistEntryView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.RoundView;
import de.friendsduel.protocol.TeamScoreView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.room.Match;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.Viewer;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

final class RoomProjection {

  private RoomProjection() {}

  static RoomView viewFor(Room room, Nickname viewer, RoundTypes roundTypes, Instant now) {
    return new RoomView(
        room.code(),
        room.phase(),
        now.toEpochMilli(),
        Arrays.stream(Team.values()).map(team -> teamView(room, team, viewer)).toList(),
        room.playlist().stream()
            .map(entry ->
                new PlaylistEntryView(entry.roundType(), entry.settings(), entry.multiplier()))
            .toList(),
        roundTypes.available().stream()
            .map(roundType ->
                new RoundTypeView(
                    roundType.id(), roundType.name(), roundTypes.defaultSettingsOf(roundType)))
            .toList(),
        room.match() == null ? null : matchView(room, viewer));
  }

  private static MatchView matchView(Room room, Nickname viewer) {
    Match match = room.match();
    return new MatchView(
        Arrays.stream(Team.values())
            .map(team -> new TeamScoreView(team, team.displayName(), match.scores().get(team)))
            .toList(),
        roundView(room, viewer),
        match.winner().orElse(null));
  }

  private static RoundView roundView(Room room, Nickname viewer) {
    Match match = room.match();
    Round<?> round = match.round();
    PlaylistEntry entry = room.playlist().get(match.roundIndex());
    return new RoundView(
        match.roundIndex() + 1,
        room.playlist().size(),
        entry.multiplier(),
        entry.roundType(),
        room.roundDeadline().map(Instant::toEpochMilli).orElse(null),
        room.players().stream()
            .map(Player::nickname)
            .filter(player -> !actionsAllowed(round, player).isEmpty())
            .map(Nickname::value)
            .toList(),
        actionsAllowed(round, viewer),
        round.viewFor(new Viewer(viewer, room.teamOf(viewer).orElseThrow())));
  }

  private static List<RoundAction> actionsAllowed(Round<?> round, Nickname player) {
    return Arrays.stream(RoundAction.values())
        .filter(action -> round.allows(player, action))
        .toList();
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
