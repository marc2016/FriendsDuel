package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A player in the snow. All times are in milliseconds since the fight began.
 *
 * @param balls the snowballs in stock
 * @param duckedAt since when the player ducks and forms a ball; missing while standing
 * @param frozenUntil until when the last hit keeps the player frozen
 * @param points what the own hits brought
 * @param lastMove when the player last did something, was hit or saw the own ball end
 */
record Thrower(
    Nickname player,
    Team team,
    Walk walk,
    List<SnowballKind> balls,
    @Nullable Integer duckedAt,
    int frozenUntil,
    int points,
    int hits,
    int throwsMade,
    int lastMove) {

  static Thrower ready(Nickname player, Team team, Walk walk) {
    return new Thrower(
        player,
        team,
        walk,
        Collections.nCopies(SnowballFightRules.FIRST_BALLS, SnowballKind.SIZE_2),
        null,
        0,
        0,
        0,
        0,
        0);
  }

  boolean isFrozenAt(int time) {
    return time < frozenUntil;
  }

  boolean isSafeAt(int time) {
    return frozenUntil > 0 && time < frozenUntil + SnowballFightRules.SAFE_MILLIS;
  }

  double height() {
    return duckedAt == null ? SnowballFightRules.FIGURE_HEIGHT : SnowballFightRules.DUCKED_HEIGHT;
  }

  boolean isTouchedBy(Snowball ball, Snowball.Place place, int time) {
    double radius = ball.kind().radius();
    return place.height() <= height() + radius
        && Math.hypot(place.x() - walk.xAt(time), place.z() - walk.zAt(time))
            <= SnowballFightRules.HALF_FIGURE + radius;
  }

  Thrower walking(Walk next, int time) {
    return with(next, balls, duckedAt, frozenUntil, throwsMade, time);
  }

  Thrower ducked(int time) {
    return with(walk.stoppedAt(time), balls, time, frozenUntil, throwsMade, time);
  }

  /** Stands up with the ball that was formed meanwhile, if there is a hand free for it. */
  Thrower stoodUp(int time, int since) {
    int size =
        Math.min(SnowballFightRules.LARGEST, (time - since) / SnowballFightRules.FORM_MILLIS);
    boolean formed = size > 0 && balls.size() < SnowballFightRules.MOST_BALLS;
    return with(
        walk,
        formed ? withOneMore(SnowballKind.ofSize(size)) : balls,
        null,
        frozenUntil,
        throwsMade,
        time);
  }

  Thrower afterThrowing(SnowballKind kind, int time) {
    List<SnowballKind> next = new ArrayList<>(balls);
    next.remove(kind);
    return with(walk.stoppedAt(time), List.copyOf(next), null, frozenUntil, throwsMade + 1, time);
  }

  /** Whoever is hit stands up in shock and loses the ball that was just being formed. */
  Thrower hitBy(SnowballKind kind, int time) {
    return with(walk.stoppedAt(time), balls, null, time + kind.frozenMillis(), throwsMade, time);
  }

  /** The own ball is gone, so the player may move again. */
  Thrower released(int time) {
    return with(walk, balls, duckedAt, frozenUntil, throwsMade, Math.max(lastMove, time));
  }

  /** The giant ball always finds a place, even in full hands. */
  Thrower withGiant() {
    return with(walk, withOneMore(SnowballKind.GIANT), duckedAt, frozenUntil, throwsMade, lastMove);
  }

  Thrower rewarded(int morePoints) {
    return new Thrower(
        player,
        team,
        walk,
        balls,
        duckedAt,
        frozenUntil,
        points + morePoints,
        hits + 1,
        throwsMade,
        lastMove);
  }

  private List<SnowballKind> withOneMore(SnowballKind kind) {
    List<SnowballKind> next = new ArrayList<>(balls);
    next.add(kind);
    return List.copyOf(next);
  }

  private Thrower with(
      Walk nextWalk,
      List<SnowballKind> nextBalls,
      @Nullable Integer nextDuckedAt,
      int nextFrozenUntil,
      int nextThrowsMade,
      int nextMove) {
    return new Thrower(
        player,
        team,
        nextWalk,
        nextBalls,
        nextDuckedAt,
        nextFrozenUntil,
        points,
        hits,
        nextThrowsMade,
        nextMove);
  }
}
