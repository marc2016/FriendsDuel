package de.friendsduel.room;

import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * Someone who is in the room without playing, such as the room admin at the television. A director
 * has no team, takes no place and is never waited for.
 *
 * @param account the account signed in at the device; it may play in the room as well, by phone
 */
public record Director(
    Nickname nickname, boolean admin, boolean connected, @Nullable UUID account) {

  /** No player chose this name, and it leaves their own to players who join with their phone. */
  static final String NAME = "Regie";

  public Director {
    Objects.requireNonNull(nickname);
  }

  public Director(Nickname nickname, boolean admin, boolean connected) {
    this(nickname, admin, connected, null);
  }

  Director withAdmin(boolean nowAdmin) {
    return new Director(nickname, nowAdmin, connected, account);
  }

  Director withConnected(boolean nowConnected) {
    return new Director(nickname, admin, nowConnected, account);
  }

  Director withoutAccount() {
    return new Director(nickname, admin, connected, null);
  }
}
