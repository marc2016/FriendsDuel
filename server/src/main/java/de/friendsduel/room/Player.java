package de.friendsduel.room;

import java.util.Objects;

public record Player(Nickname nickname, Team team, boolean admin) {

  public Player {
    Objects.requireNonNull(nickname);
    if (team == null) {
      throw new RejectionException("Bitte wähle ein Team.");
    }
  }
}
