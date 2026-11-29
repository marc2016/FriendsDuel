package de.friendsduel.connection;

import de.friendsduel.protocol.MatchView;
import de.friendsduel.protocol.PauseView;
import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.PlaylistEntryView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoundEffectOccurred;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.RoundView;
import de.friendsduel.protocol.ScoreChanged;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.protocol.TeamScoreView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.protocol.UpcomingRoundView;
import de.friendsduel.room.Match;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.Viewer;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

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

  static Optional<ServerMessage> effectFor(MatchEffect effect, Room room, Nickname viewer) {
    return switch (effect) {
      case MatchEffect.OfRound(String roundType, RoundEffect roundEffect) ->
          reaches(roundEffect, room.teamOf(viewer).orElseThrow())
              ? Optional.of(new RoundEffectOccurred(roundType, roundEffect.content()))
              : Optional.empty();
      case MatchEffect.ScoreChanged(Team team, int points) ->
          Optional.of(new ScoreChanged(team, points));
    };
  }

  private static boolean reaches(RoundEffect effect, Team viewerTeam) {
    return switch (effect) {
      case RoundEffect.ForEveryone forEveryone -> true;
      case RoundEffect.ForTeam forTeam -> forTeam.team() == viewerTeam;
    };
  }

  private static MatchView matchView(Room room, Nickname viewer) {
    Match match = room.match();
    return new MatchView(
        Arrays.stream(Team.values())
            .map(team -> new TeamScoreView(team, team.displayName(), match.scores().get(team)))
            .toList(),
        roundView(room, viewer),
        room.winner().orElse(null),
        room.upcomingEntry().map(entry -> upcomingRoundView(room, entry)).orElse(null),
        match.ready().stream().map(Nickname::value).toList(),
        room.isPaused()
            ? new PauseView(match.pauses().pausedSince().toEpochMilli(), room.missingTeams())
            : null,
        match.roundSkipped());
  }

  private static UpcomingRoundView upcomingRoundView(Room room, PlaylistEntry entry) {
    int numberOfTheCurrentRound = room.match().roundIndex() + 1;
    return new UpcomingRoundView(
        numberOfTheCurrentRound + 1,
        room.playlist().size(),
        entry.roundType(),
        entry.settings(),
        entry.multiplier());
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
        room.roundTimeLimit().map(timeLimit -> timeLimit.start().toEpochMilli()).orElse(null),
        room.roundDeadline().map(Instant::toEpochMilli).orElse(null),
        room.players().stream()
            .map(Player::nickname)
            .filter(player -> !actionsAllowed(room, player).isEmpty())
            .map(Nickname::value)
            .toList(),
        actionsAllowed(room, viewer),
        round.viewFor(new Viewer(viewer, room.teamOf(viewer).orElseThrow())));
  }

  private static List<RoundAction> actionsAllowed(Room room, Nickname player) {
    return Arrays.stream(RoundAction.values())
        .filter(action -> room.allows(player, action))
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
