package de.friendsduel.room;

import java.util.Objects;

/**
 * Someone who is in the room without playing, such as the room admin at the television. A director
 * has no team, takes no place and is never waited for.
 */
public record Director(Nickname nickname, boolean admin, boolean connected) {

  /** No player chose this name, and it leaves their own to players who join with their phone. */
  static final String NAME = "Regie";

  public Director {
    Objects.requireNonNull(nickname);
  }

  Director withAdmin(boolean nowAdmin) {
    return new Director(nickname, nowAdmin, connected);
  }

  Director withConnected(boolean nowConnected) {
    return new Director(nickname, admin, nowConnected);
  }
}
