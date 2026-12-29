package de.friendsduel.connection;

import de.friendsduel.protocol.CatalogGame;
import de.friendsduel.protocol.DirectorView;
import de.friendsduel.protocol.EveningFinished;
import de.friendsduel.protocol.GameCatalog;
import de.friendsduel.protocol.GameRatingView;
import de.friendsduel.protocol.GreetingView;
import de.friendsduel.protocol.LeadView;
import de.friendsduel.protocol.MatchView;
import de.friendsduel.protocol.PauseView;
import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.PlaylistEntryView;
import de.friendsduel.protocol.RoomOfAccountView;
import de.friendsduel.protocol.RoomOverview;
import de.friendsduel.protocol.RoomSeatView;
import de.friendsduel.protocol.RoomSummaryView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoomsOfAccount;
import de.friendsduel.protocol.RoundEffectOccurred;
import de.friendsduel.protocol.RoundStarted;
import de.friendsduel.protocol.RoundTallyView;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.RoundView;
import de.friendsduel.protocol.ScoreChanged;
import de.friendsduel.protocol.ScoreCorrected;
import de.friendsduel.protocol.ScoreCorrectionView;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.protocol.TeamScoreView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.protocol.UpcomingRoundView;
import de.friendsduel.protocol.VoteCandidateView;
import de.friendsduel.protocol.VoteView;
import de.friendsduel.protocol.Waved;
import de.friendsduel.protocol.WheelFieldView;
import de.friendsduel.room.Ballot;
import de.friendsduel.room.EveningOrder;
import de.friendsduel.room.EveningPreview;
import de.friendsduel.room.GameVote;
import de.friendsduel.room.Match;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.RoundTally;
import de.friendsduel.room.Team;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.Viewer;
import java.time.Instant;
import java.util.Arrays;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

final class RoomProjection {

  /** The round type of a round whose game is still hidden from the viewer. */
  static final String HIDDEN_ROUND_TYPE = "hidden";

  private RoomProjection() {}

  static RoomView viewFor(Room room, Nickname viewer, RoundTypes roundTypes, Instant now) {
    return viewFor(room, viewer, roundTypeViews(roundTypes, room.code()), now);
  }

  static RoomView spectatorViewFor(Room room, RoundTypes roundTypes, Instant now) {
    return spectatorViewFor(room, roundTypeViews(roundTypes, room.code()), now);
  }

  static RoomView viewFor(
      Room room, Nickname viewer, List<RoundTypeView> roundTypeViews, Instant now) {
    return view(room, Optional.of(viewer), roundTypeViews, now);
  }

  static RoomView spectatorViewFor(Room room, List<RoundTypeView> roundTypeViews, Instant now) {
    return view(room, Optional.empty(), roundTypeViews, now);
  }

  /**
   * The games on offer in a room, the same for every viewer. Their choices come from the database,
   * so a room shown to all its devices asks for them once, not once per device.
   */
  static List<RoundTypeView> roundTypeViews(RoundTypes roundTypes, String roomCode) {
    boolean thinkingBots = roundTypes.thinkingBotsAvailableIn(roomCode);
    return roundTypes.available().stream()
        .map(roundType -> roundTypeView(roundType, roundTypes, thinkingBots))
        .toList();
  }

  /** The games a visitor without a room can start: only those on offer. */
  static GameCatalog gameCatalogOf(RoundTypes roundTypes) {
    boolean thinkingBots = roundTypes.thinkingBotsAvailable();
    return new GameCatalog(
        roundTypes.available().stream()
            .filter(roundTypes::isOffered)
            .map(game ->
                new CatalogGame(
                    roundTypeView(game, roundTypes, thinkingBots), roundTypes.soloPlayOf(game)))
            .toList());
  }

  private static RoomView view(
      Room room, Optional<Nickname> viewer, List<RoundTypeView> roundTypeViews, Instant now) {
    return new RoomView(
        room.code(),
        room.phase(),
        now.toEpochMilli(),
        Arrays.stream(Team.values()).map(team -> teamView(room, team, viewer)).toList(),
        room.directors().stream()
            .map(director ->
                new DirectorView(
                    director.nickname().value(),
                    director.admin(),
                    viewer.equals(Optional.of(director.nickname())),
                    director.connected()))
            .toList(),
        room.maxPlayers(),
        room.look(),
        room.order(),
        room.preview(),
        room.advance(),
        room.choice(),
        room.ratings(),
        playlistView(room, viewer, now),
        roundTypeViews,
        // Which devices are connected is known only to the participants.
        false,
        voteView(room, viewer),
        ratingView(room, viewer),
        room.match() == null ? null : matchView(room, viewer, now));
  }

  private static @Nullable VoteView voteView(Room room, Optional<Nickname> viewer) {
    if (room.phase() != RoomPhase.VOTE) {
      return null;
    }
    GameVote vote = room.vote();
    boolean secret = room.preview() == EveningPreview.SURPRISE;
    boolean seesTheWinners = !secret || viewer.filter(player -> isAdmin(room, player)).isPresent();
    return new VoteView(
        vote.startedAt().toEpochMilli(),
        vote.endsAt().toEpochMilli(),
        vote.rules().votesPerPlayer(),
        vote.candidates().stream()
            .map(PlaylistEntry::roundType)
            .map(game -> new VoteCandidateView(game, secret ? null : vote.votesFor(game)))
            .toList(),
        secret,
        viewer.flatMap(vote::ballotOf).map(Ballot::games).orElse(List.of()),
        vote.ballots().stream()
            .filter(Ballot::done)
            .map(ballot -> ballot.player().value())
            .toList(),
        vote.isClosed(),
        vote.isClosed() && seesTheWinners ? vote.winners() : null,
        room.votedEveningStartsAt().map(Instant::toEpochMilli).orElse(null));
  }

  private static @Nullable GameRatingView ratingView(Room room, Optional<Nickname> viewer) {
    return viewer
        .filter(room::mayRate)
        .map(player ->
            new GameRatingView(
                room.rating().game(),
                room.rating().startedAt().toEpochMilli(),
                room.rating().endsAt().toEpochMilli()))
        .orElse(null);
  }

  private static boolean isAdmin(Room room, Nickname nickname) {
    return room.players().stream()
        .anyMatch(player -> player.admin() && player.nickname().equals(nickname));
  }

  private static RoundTypeView roundTypeView(
      RoundType<?, ?> roundType, RoundTypes roundTypes, boolean thinkingBots) {
    boolean offered = roundTypes.isOffered(roundType);
    RoundTypePresentation presentation = roundType.presentation();
    return new RoundTypeView(
        roundType.id(),
        roundType.name(),
        presentation.description(),
        presentation.steps(),
        presentation.lineup(),
        presentation.minutes(),
        roundType.level(),
        roundTypes.defaultSettingsOf(roundType),
        roundTypes.settingsChoicesOf(roundType),
        offered,
        offered ? null : roundTypes.notOfferedReasonOf(roundType),
        roundType.botsCanPlay(),
        thinkingBots && roundType.thinkingBotsCanPlay());
  }

  static RoomOverview overviewOf(Collection<Room> rooms, @Nullable String signedInAs) {
    return new RoomOverview(rooms.stream().map(RoomProjection::summaryOf).toList(), signedInAs);
  }

  private static RoomSummaryView summaryOf(Room room) {
    Match match = room.match();
    return new RoomSummaryView(
        room.code(),
        room.phase(),
        room.players().size(),
        (int) room.players().stream().filter(Player::connected).count(),
        room.openedAt().toEpochMilli(),
        room.lastActivityAt().toEpochMilli(),
        room.phase() == RoomPhase.ROUND
            ? room.playlist().get(match.positionOf(match.roundIndex())).roundType()
            : null,
        match == null ? 0 : match.roundIndex() + 1,
        room.playlist().size(),
        room.canBePaused(),
        room.canBeResumed(),
        room.players().stream()
            .map(player ->
                new RoomSeatView(
                    player.nickname().value(),
                    player.team(),
                    player.connected(),
                    player.admin(),
                    player.isBot()))
            .toList());
  }

  static RoomsOfAccount roomsOf(UUID account, Collection<Room> rooms, RoundTypes roundTypes) {
    return new RoomsOfAccount(
        rooms.stream()
            .filter(room -> !room.placesOf(account).isEmpty())
            .sorted(Comparator.comparing(Room::lastActivityAt).reversed())
            .map(room -> roomOfAccountView(room, room.placesOf(account), roundTypes))
            .toList());
  }

  private static RoomOfAccountView roomOfAccountView(
      Room room, List<Nickname> places, RoundTypes roundTypes) {
    return new RoomOfAccountView(
        room.code(),
        room.phase(),
        room.phase() == RoomPhase.ROUND
            ? roundTypes
                .roundType(
                    room.playlist()
                        .get(room.match().positionOf(room.match().roundIndex()))
                        .roundType())
                .name()
            : null,
        room.players().stream()
            .map(Player::nickname)
            .filter(nickname -> !places.contains(nickname))
            .map(Nickname::value)
            .toList(),
        room.lastActivityAt().toEpochMilli(),
        places.stream().anyMatch(room::isAdmin));
  }

  static Optional<ServerMessage> effectFor(MatchEffect effect, Room room, Nickname viewer) {
    return effectFor(effect, room.teamOf(viewer));
  }

  static Optional<ServerMessage> spectatorEffectFor(MatchEffect effect) {
    return effectFor(effect, Optional.empty());
  }

  private static Optional<ServerMessage> effectFor(MatchEffect effect, Optional<Team> viewerTeam) {
    return switch (effect) {
      case MatchEffect.OfRound(String roundType, RoundEffect roundEffect) ->
          reaches(roundEffect, viewerTeam)
              ? Optional.of(new RoundEffectOccurred(roundType, roundEffect.content()))
              : Optional.empty();
      case MatchEffect.ScoreChanged(Team team, int points) ->
          Optional.of(new ScoreChanged(team, points));
      case MatchEffect.ScoreCorrected(Team team, int amount) ->
          Optional.of(new ScoreCorrected(team, amount));
      case MatchEffect.RoundStarted(int number, int count) ->
          Optional.of(new RoundStarted(number, count));
      case MatchEffect.EveningFinished(Optional<Team> winner) ->
          Optional.of(new EveningFinished(winner.orElse(null)));
      case MatchEffect.Waved(Nickname player, Instant at) ->
          Optional.of(new Waved(player.value(), at.toEpochMilli()));
    };
  }

  private static boolean reaches(RoundEffect effect, Optional<Team> viewerTeam) {
    return switch (effect) {
      case RoundEffect.ForEveryone forEveryone -> true;
      case RoundEffect.ForTeam forTeam -> viewerTeam.equals(Optional.of(forTeam.team()));
    };
  }

  private static List<PlaylistEntryView> playlistView(
      Room room, Optional<Nickname> viewer, Instant now) {
    var entries = room.playlist();
    return IntStream.range(0, entries.size())
        .mapToObj(position -> {
          PlaylistEntry entry = entries.get(position);
          return room.isHiddenFrom(position, viewer, now)
              ? new PlaylistEntryView(null, null, entry.multiplier(), true)
              : new PlaylistEntryView(
                  entry.roundType(), entry.settings(), entry.multiplier(), false);
        })
        .toList();
  }

  private static List<WheelFieldView> wheelView(Room room, Optional<Nickname> viewer, Instant now) {
    return room.wheelFields().stream()
        .map(position -> {
          PlaylistEntry entry = room.playlist().get(position);
          return new WheelFieldView(
              position,
              entry.multiplier(),
              room.isHiddenFrom(position, viewer, now) ? null : entry.roundType());
        })
        .toList();
  }

  private static @Nullable LeadView leadView(Room room, Optional<Nickname> viewer, Instant now) {
    if (!room.isInLead()) {
      return null;
    }
    int position = room.match().positionOf(room.match().roundIndex() + 1);
    PlaylistEntry entry = room.playlist().get(position);
    return new LeadView(
        room.leadStartedAt().orElseThrow().toEpochMilli(),
        room.leadLandsAt().orElseThrow().toEpochMilli(),
        room.leadEndsAt().orElseThrow().toEpochMilli(),
        room.leadSpins(),
        position,
        entry.multiplier(),
        room.isHiddenFrom(position, viewer, now) ? null : entry.roundType());
  }

  private static MatchView matchView(Room room, Optional<Nickname> viewer, Instant now) {
    Match match = room.match();
    return new MatchView(
        Arrays.stream(Team.values())
            .map(team -> teamScoreView(team, match.scores().get(team)))
            .toList(),
        roundView(room, viewer, now),
        room.winner().orElse(null),
        room.order() == EveningOrder.WHEEL && !room.upcomingIsRevealed(now)
            ? null
            : room.upcomingEntry()
                .map(entry -> upcomingRoundView(room, entry, viewer, now))
                .orElse(null),
        match.ready().stream().map(Nickname::value).toList(),
        room.isPaused()
            ? new PauseView(
                match.pauses().pausedSince().toEpochMilli(),
                room.missingTeams(),
                match.pauses().isForMissingTeam(),
                room.isInIntro(),
                room.isInReading(),
                room.isInStandings(),
                room.introEndsAt().map(Instant::toEpochMilli).orElse(null),
                room.greetingStartsAt().map(Instant::toEpochMilli).orElse(null),
                room.greetings().stream()
                    .map(greeting ->
                        new GreetingView(greeting.nickname().value(), greeting.sentence()))
                    .toList(),
                Optional.ofNullable(match.pauses().endsAt())
                    .map(Instant::toEpochMilli)
                    .orElse(null))
            : null,
        match.roundSkipped(),
        match.tallies().stream().map(tally -> roundTallyView(room, tally)).toList(),
        match.corrections().stream()
            .map(correction ->
                new ScoreCorrectionView(
                    correction.roundIndex() + 1, correction.team(), correction.amount()))
            .toList(),
        wheelView(room, viewer, now),
        leadView(room, viewer, now));
  }

  private static RoundTallyView roundTallyView(Room room, RoundTally tally) {
    return new RoundTallyView(
        tally.roundIndex() + 1,
        room.entryOfRound(tally.roundIndex()).multiplier(),
        Arrays.stream(Team.values())
            .filter(tally.points()::containsKey)
            .map(team -> teamScoreView(team, tally.points().get(team)))
            .toList(),
        tally.skipped());
  }

  private static TeamScoreView teamScoreView(Team team, int points) {
    return new TeamScoreView(team, team.displayName(), points);
  }

  private static UpcomingRoundView upcomingRoundView(
      Room room, PlaylistEntry entry, Optional<Nickname> viewer, Instant now) {
    int numberOfTheCurrentRound = room.match().roundIndex() + 1;
    boolean hidden =
        room.isHiddenFrom(room.match().positionOf(numberOfTheCurrentRound), viewer, now);
    return new UpcomingRoundView(
        numberOfTheCurrentRound + 1,
        room.playlist().size(),
        hidden ? null : entry.roundType(),
        hidden ? null : entry.settings(),
        entry.multiplier(),
        hidden);
  }

  // While the next game of a surprise is still hidden, the round shows nothing of it. Before the
  // first round there is none to show.
  private static @Nullable RoundView roundView(Room room, Optional<Nickname> viewer, Instant now) {
    Match match = room.match();
    Round<?> round = match.round();
    if (round == null) {
      return null;
    }
    int position = match.positionOf(match.roundIndex());
    PlaylistEntry entry = room.playlist().get(position);
    boolean hidden = room.isHiddenFrom(position, viewer, now);
    return new RoundView(
        match.roundIndex() + 1,
        room.playlist().size(),
        entry.multiplier(),
        hidden ? HIDDEN_ROUND_TYPE : entry.roundType(),
        room.roundTimeLimit().map(timeLimit -> timeLimit.start().toEpochMilli()).orElse(null),
        room.roundDeadline().map(Instant::toEpochMilli).orElse(null),
        room.roundSignal().map(Instant::toEpochMilli).orElse(null),
        room.players().stream()
            .map(Player::nickname)
            .filter(player -> isAtTurn(room, player))
            .map(Nickname::value)
            .toList(),
        !room.isPaused() && room.everyParticipantMayAct(),
        viewer.map(player -> actionsAllowed(room, player)).orElse(List.of()),
        hidden ? Map.of() : round.viewFor(roundViewer(room, viewer)));
  }

  private static Viewer roundViewer(Room room, Optional<Nickname> viewer) {
    return viewer
        .flatMap(player -> room.teamOf(player).<Viewer>map(team -> new Viewer.Player(player, team)))
        .orElseGet(Viewer.Spectator::new);
  }

  private static boolean isAtTurn(Room room, Nickname player) {
    return actionsAllowed(room, player).stream().anyMatch(action -> !action.roomAdminOnly());
  }

  private static List<RoundAction> actionsAllowed(Room room, Nickname player) {
    return Arrays.stream(RoundAction.values())
        .filter(action -> room.allows(player, action))
        .toList();
  }

  private static TeamView teamView(Room room, Team team, Optional<Nickname> viewer) {
    return new TeamView(
        team,
        team.displayName(),
        room.players().stream()
            .filter(player -> player.team() == team)
            .map(player ->
                new PlayerView(
                    player.nickname().value(),
                    player.admin(),
                    viewer.equals(Optional.of(player.nickname())),
                    player.connected(),
                    player.avatar(),
                    player.bot()))
            .toList());
  }
}
