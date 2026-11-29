package de.friendsduel.room;

import java.util.List;

public record Room(String code, List<Player> players) {

  public static Room openedBy(String code, Nickname nickname, Team team) {
    return new Room(code, List.of(new Player(nickname, team, true)));
  }

  public Player admin() {
    return players.stream().filter(Player::admin).findFirst().orElseThrow();
  }
}
