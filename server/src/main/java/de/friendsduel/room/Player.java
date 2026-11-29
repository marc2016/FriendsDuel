package de.friendsduel.room;

import java.util.Objects;

public record Player(Nickname nickname, Team team, boolean admin, boolean connected) {

  public Player {
    Objects.requireNonNull(nickname);
    if (team == null) {
      throw new RejectionException("Bitte wähle ein Team.");
    }
  }

  Player withTeam(Team newTeam) {
    return new Player(nickname, newTeam, admin, connected);
  }

  Player withAdmin(boolean nowAdmin) {
    return new Player(nickname, team, nowAdmin, connected);
  }

  Player withConnected(boolean nowConnected) {
    return new Player(nickname, team, admin, nowConnected);
  }
}
