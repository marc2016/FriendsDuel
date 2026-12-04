package de.friendsduel.room;

import java.util.Objects;

public record Player(
    Nickname nickname, Team team, boolean admin, boolean connected, Avatar avatar) {

  public Player {
    Objects.requireNonNull(nickname);
    if (team == null) {
      throw new RejectionException("Bitte wähle ein Team.");
    }
    // Players who joined without a figure, also in rooms saved before there were figures.
    if (avatar == null) {
      avatar = Avatar.fallbackFor(nickname);
    }
  }

  Player withTeam(Team newTeam) {
    return new Player(nickname, newTeam, admin, connected, avatar);
  }

  Player withAdmin(boolean nowAdmin) {
    return new Player(nickname, team, nowAdmin, connected, avatar);
  }

  Player withConnected(boolean nowConnected) {
    return new Player(nickname, team, admin, nowConnected, avatar);
  }
}
