package de.friendsduel.room;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.function.UnaryOperator;
import java.util.stream.Stream;

public record Room(
    String code, List<Player> players, Instant adminHandoverAt, List<PlaylistEntry> playlist) {

  private static final int MAX_PLAYERS = 12;
  private static final Duration ADMIN_ABSENCE_LIMIT = Duration.ofMinutes(2);

  public static Room openedBy(String code, Nickname nickname, Team team) {
    return new Room(code, List.of(new Player(nickname, team, true, true)), null, List.of());
  }

  public Room joinedBy(Nickname nickname, Team team) {
    if (players.size() >= MAX_PLAYERS) {
      throw new RejectionException("Der Raum ist voll.");
    }
    if (players.stream().anyMatch(player -> player.nickname().isSameAs(nickname))) {
      throw new RejectionException("Dieser Name ist schon vergeben.");
    }
    return withPlayers(
        Stream.concat(players.stream(), Stream.of(new Player(nickname, team, !hasAdmin(), true)))
            .toList());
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
    return leftBy(removed);
  }

  public Room leftBy(Nickname nickname) {
    boolean adminLeft = isAdmin(nickname);
    Room remaining =
        withPlayers(
            players.stream().filter(player -> !player.nickname().equals(nickname)).toList());
    return adminLeft ? remaining.withAdminRoleForTheConnectedPlayerLongestInTheRoom() : remaining;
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
    return new Room(code, changedPlayers, adminHandoverAt, playlist);
  }

  private Room withAdminHandoverAt(Instant moment) {
    return new Room(code, players, moment, playlist);
  }

  private Room withPlaylistEdited(Consumer<List<PlaylistEntry>> edit) {
    var changedPlaylist = new ArrayList<>(playlist);
    edit.accept(changedPlaylist);
    return new Room(code, players, adminHandoverAt, List.copyOf(changedPlaylist));
  }

  private void requireAdmin(Nickname requester) {
    if (!isAdmin(requester)) {
      throw new RejectionException("Das darf nur der Raum-Admin.");
    }
  }

  private void requireEntryAt(int position) {
    if (position < 0 || position >= playlist.size()) {
      throw new RejectionException("Diesen Eintrag gibt es nicht.");
    }
  }

  private boolean hasAdmin() {
    return players.stream().anyMatch(Player::admin);
  }

  private boolean isAdmin(Nickname nickname) {
    return players.stream()
        .anyMatch(player -> player.nickname().equals(nickname) && player.admin());
  }
}
