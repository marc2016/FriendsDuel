package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** What everybody knows about a player; see {@link Thrower}. */
public record SeenThrower(
    String nickname,
    Team team,
    Walk walk,
    List<SnowballKind> balls,
    @Nullable Integer duckedAt,
    int frozenUntil,
    int points,
    int hits) {

  static SeenThrower of(Thrower thrower) {
    return new SeenThrower(
        thrower.player().value(),
        thrower.team(),
        thrower.walk(),
        thrower.balls(),
        thrower.duckedAt(),
        thrower.frozenUntil(),
        thrower.points(),
        thrower.hits());
  }
}
