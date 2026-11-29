package de.friendsduel.room;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.function.UnaryOperator;
import java.util.stream.Stream;

public record Room(
    String code,
    List<Player> players,
    Instant adminHandoverAt,
    List<PlaylistEntry> playlist,
    Match match) {

  private static final int MAX_PLAYERS = 12;
  private static final Duration ADMIN_ABSENCE_LIMIT = Duration.ofMinutes(2);

  public static Room openedBy(String code, Nickname nickname, Team team) {
    return new Room(code, List.of(new Player(nickname, team, true, true)), null, List.of(), null);
  }

  public Room joinedBy(Nickname nickname, Team team) {
    if (players.size() >= MAX_PLAYERS) {
      throw new RejectionException("Der Raum ist voll.");
    }
    if (players.stream().anyMatch(player -> player.nickname().isSameAs(nickname))) {
      throw new RejectionException("Dieser Name ist schon vergeben.");
    }
    Room joined =
        withPlayers(
            Stream.concat(
                    players.stream(), Stream.of(new Player(nickname, team, !hasAdmin(), true)))
                .toList());
    return joined.withRunningEveningChanged(evening -> evening.withLateJoiner(nickname, team));
  }

  public Room withOwnTeamChangedBy(Nickname nickname, Team team) {
    if (match != null) {
      throw new RejectionException("Während des Abends kannst du das Team nicht selbst wechseln.");
    }
    return withPlayerInTeam(nickname, team);
  }

  public Room withPlayerInTeam(Nickname nickname, Team team) {
    return withPlayerChanged(nickname, player -> player.withTeam(team));
  }

  public Room withPlayerMovedBy(Nickname requester, Nickname moved, Team team) {
    requireAdmin(requester);
    return withPlayerInTeam(moved, team);
  }

  public Room withPlayerAway(Nickname nickname, Instant now) {
    Room withPlayerAway = withPlayerChanged(nickname, player -> player.withConnected(false));
    return isAdmin(nickname)
        ? withPlayerAway.withAdminHandoverAt(now.plus(ADMIN_ABSENCE_LIMIT))
        : withPlayerAway;
  }

  public Room withPlayerBack(Nickname nickname) {
    Room withPlayerBack = withPlayerChanged(nickname, player -> player.withConnected(true));
    if (!hasAdmin()) {
      return withPlayerBack.withPlayerChanged(nickname, player -> player.withAdmin(true));
    }
    return isAdmin(nickname) ? withPlayerBack.withAdminHandoverAt(null) : withPlayerBack;
  }

  public Room withAdminHandedOverIfDue(Instant now) {
    if (adminHandoverAt == null || now.isBefore(adminHandoverAt)) {
      return this;
    }
    return withPlayers(players.stream().map(player -> player.withAdmin(false)).toList())
        .withAdminHandoverAt(null)
        .withAdminRoleForTheConnectedPlayerLongestInTheRoom();
  }

  public Room withPlayerRemovedBy(Nickname requester, Nickname removed) {
    requireAdmin(requester);
    if (removed.equals(requester)) {
      throw new RejectionException("Du kannst dich nicht selbst entfernen.");
    }
    return without(removed).withRunningEveningChanged(evening -> evening.withoutPlayer(removed));
  }

  public Room leftBy(Nickname nickname) {
    if (match != null) {
      throw new RejectionException("Während des Abends lässt sich der Raum nicht verlassen.");
    }
    return without(nickname);
  }

  public Room withPlaylistEntryAddedBy(
      Nickname requester, String roundType, Map<String, Object> settings) {
    requireAdmin(requester);
    return withPlaylistEdited(entries -> entries.add(new PlaylistEntry(roundType, settings, 1)));
  }

  public Room withPlaylistEntryRemovedBy(Nickname requester, int position) {
    requireAdmin(requester);
    requireEntryAt(position);
    return withPlaylistEdited(entries -> entries.remove(position));
  }

  public Room withPlaylistEntryMovedBy(Nickname requester, int from, int to) {
    requireAdmin(requester);
    requireEntryAt(from);
    requireEntryAt(to);
    return withPlaylistEdited(entries -> entries.add(to, entries.remove(from)));
  }

  public Room withMultiplierSetBy(Nickname requester, int position, int multiplier) {
    requireAdmin(requester);
    requireEntryAt(position);
    return withPlaylistEdited(
        entries -> entries.set(position, entries.get(position).withMultiplier(multiplier)));
  }

  public Room startedBy(Nickname requester, Instant now, long seed, RoundStarter roundStarter) {
    requireAdmin(requester);
    if (match != null) {
      throw new RejectionException("Der Abend läuft schon.");
    }
    if (playlist.isEmpty()) {
      throw new RejectionException("Für den Abend ist mindestens eine Runde nötig.");
    }
    requireConnectedPlayerInEveryTeam();
    return withMatch(
        Match.start(playlist.getFirst(), teams(), this::isConnected, now, seed, roundStarter));
  }

  public RoomChange withRoundActionBy(Nickname player, RoundAction action) {
    if (!allows(player, action)) {
      throw new RejectionException("Das ist gerade nicht erlaubt.");
    }
    return withRoundEvent(new PlayerActed(player, action));
  }

  public Room withReadyDeclaredBy(Nickname player, Instant now, RoundStarter roundStarter) {
    requireRoundBreak();
    return withMatch(match.withReady(player))
        .withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter);
  }

  public Room withNextRoundIfEveryConnectedPlayerIsReady(Instant now, RoundStarter roundStarter) {
    return phase() == RoomPhase.ROUND_BREAK && everyConnectedPlayerIsReady()
        ? withNextRound(now, roundStarter)
        : this;
  }

  public Room withNextRoundStartedBy(Nickname requester, Instant now, RoundStarter roundStarter) {
    requireAdmin(requester);
    requireRoundBreak();
    return withNextRound(now, roundStarter);
  }

  public boolean allows(Nickname player, RoundAction action) {
    return phase() == RoomPhase.ROUND
        && match.takesPartInTheRound(player)
        && match.round().allows(player, action);
  }

  public Room withNewEveningPreparedBy(Nickname requester) {
    requireAdmin(requester);
    if (phase() != RoomPhase.RESULT) {
      throw new RejectionException(
          "Ein neuer Abend lässt sich erst nach dem Ergebnis vorbereiten.");
    }
    return withMatch(null);
  }

  public RoomChange withRoundTimeUpIfDue(Instant now) {
    return roundDeadline().filter(deadline -> !now.isBefore(deadline)).isPresent()
        ? withRoundEvent(new TimeUp())
        : RoomChange.withoutEffects(this);
  }

  public Optional<Instant> roundDeadline() {
    return roundTimeLimit().map(TimeLimit::end);
  }

  public Optional<TimeLimit> roundTimeLimit() {
    return phase() == RoomPhase.ROUND ? match.timeLimit() : Optional.empty();
  }

  public RoomPhase phase() {
    if (match == null) {
      return RoomPhase.LOBBY;
    }
    if (!match.isOver()) {
      return RoomPhase.ROUND;
    }
    return upcomingIndex() < playlist.size() ? RoomPhase.ROUND_BREAK : RoomPhase.RESULT;
  }

  public Optional<PlaylistEntry> upcomingEntry() {
    return phase() == RoomPhase.ROUND_BREAK
        ? Optional.of(playlist.get(upcomingIndex()))
        : Optional.empty();
  }

  public Optional<Team> winner() {
    return phase() == RoomPhase.RESULT ? match.leader() : Optional.empty();
  }

  public Optional<Team> teamOf(Nickname nickname) {
    return players.stream()
        .filter(player -> player.nickname().equals(nickname))
        .map(Player::team)
        .findFirst();
  }

  private Map<Team, List<Nickname>> teams() {
    return Team.perTeam(team ->
        players.stream().filter(player -> player.team() == team).map(Player::nickname).toList());
  }

  private RoomChange withRoundEvent(RoundEvent event) {
    PlaylistEntry entry = playlist.get(match.roundIndex());
    RoundStep<Match> step = match.after(event, entry.multiplier());
    return new RoomChange(withMatch(step.state()), effectsOf(entry, step, step.state()));
  }

  private List<MatchEffect> effectsOf(PlaylistEntry entry, RoundStep<Match> step, Match after) {
    return Stream.<MatchEffect>concat(
            step.effects().stream()
                .map(effect -> new MatchEffect.OfRound(entry.roundType(), effect)),
            Arrays.stream(Team.values())
                .filter(team -> !after.scores().get(team).equals(match.scores().get(team)))
                .map(team -> new MatchEffect.ScoreChanged(team, after.scores().get(team))))
        .toList();
  }

  private int upcomingIndex() {
    return match.roundIndex() + 1;
  }

  private boolean everyConnectedPlayerIsReady() {
    List<Player> connected = players.stream().filter(Player::connected).toList();
    return !connected.isEmpty()
        && connected.stream().allMatch(player -> match.ready().contains(player.nickname()));
  }

  private Room withNextRound(Instant now, RoundStarter roundStarter) {
    return withMatch(
        match.withNextRound(playlist.get(upcomingIndex()), this::isConnected, now, roundStarter));
  }

  private Room withRunningEveningChanged(UnaryOperator<Match> change) {
    return eveningIsRunning() ? withMatch(change.apply(match)) : this;
  }

  private boolean eveningIsRunning() {
    return phase() == RoomPhase.ROUND || phase() == RoomPhase.ROUND_BREAK;
  }

  private Room withMatch(Match changedMatch) {
    return new Room(code, players, adminHandoverAt, playlist, changedMatch);
  }

  private Room without(Nickname nickname) {
    boolean adminLeft = isAdmin(nickname);
    Room remaining =
        withPlayers(
            players.stream().filter(player -> !player.nickname().equals(nickname)).toList());
    return adminLeft ? remaining.withAdminRoleForTheConnectedPlayerLongestInTheRoom() : remaining;
  }

  private Room withAdminRoleForTheConnectedPlayerLongestInTheRoom() {
    return players.stream()
        .filter(Player::connected)
        .findFirst()
        .map(successor -> withPlayerChanged(successor.nickname(), player -> player.withAdmin(true)))
        .orElse(this);
  }

  private Room withPlayerChanged(Nickname nickname, UnaryOperator<Player> change) {
    return withPlayers(
        players.stream()
            .map(player -> player.nickname().equals(nickname) ? change.apply(player) : player)
            .toList());
  }

  private Room withPlayers(List<Player> changedPlayers) {
    return new Room(code, changedPlayers, adminHandoverAt, playlist, match);
  }

  private Room withAdminHandoverAt(Instant moment) {
    return new Room(code, players, moment, playlist, match);
  }

  private Room withPlaylistEdited(Consumer<List<PlaylistEntry>> edit) {
    if (match != null) {
      throw new RejectionException("Während des Abends lässt sich die Playlist nicht ändern.");
    }
    var changedPlaylist = new ArrayList<>(playlist);
    edit.accept(changedPlaylist);
    return new Room(code, players, adminHandoverAt, List.copyOf(changedPlaylist), match);
  }

  private void requireAdmin(Nickname requester) {
    if (!isAdmin(requester)) {
      throw new RejectionException("Das darf nur der Raum-Admin.");
    }
  }

  private void requireRoundBreak() {
    if (phase() != RoomPhase.ROUND_BREAK) {
      throw new RejectionException("Gerade ist keine Rundenpause.");
    }
  }

  private void requireConnectedPlayerInEveryTeam() {
    for (Team team : Team.values()) {
      if (players.stream().noneMatch(player -> player.team() == team && player.connected())) {
        throw new RejectionException(
            "Team %s braucht noch einen verbundenen Spieler.".formatted(team.displayName()));
      }
    }
  }

  private void requireEntryAt(int position) {
    if (position < 0 || position >= playlist.size()) {
      throw new RejectionException("Diesen Eintrag gibt es nicht.");
    }
  }

  private boolean isConnected(Nickname nickname) {
    return players.stream()
        .anyMatch(player -> player.nickname().equals(nickname) && player.connected());
  }

  private boolean hasAdmin() {
    return players.stream().anyMatch(Player::admin);
  }

  private boolean isAdmin(Nickname nickname) {
    return players.stream()
        .anyMatch(player -> player.nickname().equals(nickname) && player.admin());
  }
}
