package de.friendsduel.room;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

// Seats of guests have no account, also in rooms saved before there were accounts. A bot has a
// level instead: the server plays it, it has no device and is always connected.
public record Player(
    Nickname nickname,
    Team team,
    boolean admin,
    boolean connected,
    Avatar avatar,
    @Nullable UUID account,
    @Nullable BotLevel bot) {

  public Player {
    Objects.requireNonNull(nickname);
    if (team == null) {
      throw new RejectionException("Bitte wähle ein Team.");
    }
    // Players who joined without a figure, also in rooms saved before there were figures.
    if (avatar == null) {
      avatar = Avatar.fallbackFor(nickname);
    }
    if (avatar.isRobot() && bot == null) {
      throw new RejectionException("Diese Figur gibt es so nicht.");
    }
  }

  public Player(
      Nickname nickname,
      Team team,
      boolean admin,
      boolean connected,
      Avatar avatar,
      @Nullable UUID account) {
    this(nickname, team, admin, connected, avatar, account, null);
  }

  static Player bot(Nickname nickname, Team team, BotLevel level) {
    return new Player(nickname, team, false, true, Avatar.robot(), null, level);
  }

  @JsonIgnore
  public boolean isBot() {
    return bot != null;
  }

  @JsonIgnore
  public boolean isHuman() {
    return bot == null;
  }

  public Player(Nickname nickname, Team team, boolean admin, boolean connected, Avatar avatar) {
    this(nickname, team, admin, connected, avatar, null);
  }

  Player withLevel(BotLevel newLevel) {
    return new Player(nickname, team, admin, connected, avatar, account, newLevel);
  }

  Player withTeam(Team newTeam) {
    return new Player(nickname, newTeam, admin, connected, avatar, account, bot);
  }

  Player withAdmin(boolean nowAdmin) {
    return new Player(nickname, team, nowAdmin, connected, avatar, account, bot);
  }

  Player withAvatar(Avatar newAvatar) {
    return new Player(nickname, team, admin, connected, newAvatar, account, bot);
  }

  Player withoutAccount() {
    return new Player(nickname, team, admin, connected, avatar, null, bot);
  }

  Player withConnected(boolean nowConnected) {
    return new Player(nickname, team, admin, nowConnected, avatar, account, bot);
  }
}
