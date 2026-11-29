package de.friendsduel.room;

import java.util.List;
import java.util.stream.Stream;

public record Room(String code, List<Player> players) {

  private static final int MAX_PLAYERS = 12;

  public static Room openedBy(String code, Nickname nickname, Team team) {
    return new Room(code, List.of(new Player(nickname, team, true)));
  }

  public Room joinedBy(Nickname nickname, Team team) {
    if (players.size() >= MAX_PLAYERS) {
      throw new RejectionException("Der Raum ist voll.");
    }
    if (players.stream().anyMatch(player -> player.nickname().isSameAs(nickname))) {
      throw new RejectionException("Dieser Name ist schon vergeben.");
    }
    return new Room(
        code,
        Stream.concat(players.stream(), Stream.of(new Player(nickname, team, false))).toList());
  }

  public Room withPlayerInTeam(Nickname nickname, Team team) {
    return new Room(
        code,
        players.stream()
            .map(player ->
                player.nickname().equals(nickname)
                    ? new Player(nickname, team, player.admin())
                    : player)
            .toList());
  }

  public Room leftBy(Nickname nickname) {
    return new Room(
        code, players.stream().filter(player -> !player.nickname().equals(nickname)).toList());
  }
}
