package de.friendsduel.room;

import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

// Seats of guests have no account, also in rooms saved before there were accounts.
public record Player(
    Nickname nickname,
    Team team,
    boolean admin,
    boolean connected,
    Avatar avatar,
    @Nullable UUID account) {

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

  public Player(Nickname nickname, Team team, boolean admin, boolean connected, Avatar avatar) {
    this(nickname, team, admin, connected, avatar, null);
  }

  Player withTeam(Team newTeam) {
    return new Player(nickname, newTeam, admin, connected, avatar, account);
  }

  Player withAdmin(boolean nowAdmin) {
    return new Player(nickname, team, nowAdmin, connected, avatar, account);
  }

  Player withAvatar(Avatar newAvatar) {
    return new Player(nickname, team, admin, connected, newAvatar, account);
  }

  Player withoutAccount() {
    return new Player(nickname, team, admin, connected, avatar, null);
  }

  Player withConnected(boolean nowConnected) {
    return new Player(nickname, team, admin, nowConnected, avatar, account);
  }
}
