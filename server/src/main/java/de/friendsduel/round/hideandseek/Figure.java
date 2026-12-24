package de.friendsduel.round.hideandseek;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.walking.StepAllowance;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldMap;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

/**
 * One player in the world.
 *
 * @param lookX where the figure walked last and where a torch shines, from -100 to 100
 * @param step the number of the last step counted, so that the device knows which are still open
 * @param movedAt the tick of the last movement
 * @param darkUntil the tick at which the torch goes on again
 */
record Figure(
    Nickname player,
    boolean seeks,
    Walker walker,
    int lookX,
    int lookY,
    long step,
    StepAllowance allowance,
    @Nullable Costume costume,
    int movedAt,
    int darkUntil,
    boolean found) {

  static Figure at(Walker start, Nickname player, boolean seeks, Instant now) {
    return new Figure(
        player, seeks, start, 0, Walker.FULL_SPEED, 0, StepAllowance.full(now), null, 0, 0, false);
  }

  boolean hides() {
    return !seeks && !found;
  }

  boolean hasLight(int tick) {
    return seeks && tick >= darkUntil;
  }

  /**
   * Takes one step. A step that comes too fast is counted without moving, so that the device sees
   * where the figure really stands.
   */
  Figure walked(long number, int x, int y, int tick, Instant at, WorldMap map) {
    StepAllowance filled = allowance.filledUp(at);
    if (found || (x == 0 && y == 0) || !filled.allowsAStep()) {
      return new Figure(
          player, seeks, walker, lookX, lookY, number, filled, costume, movedAt, darkUntil, found);
    }
    double pace = costume == null ? 1 : HideAndSeekRules.PACE_IN_COSTUME;
    return new Figure(
        player,
        seeks,
        walker.step(x, y, pace, map),
        x,
        y,
        number,
        filled.afterAStep(),
        costume,
        tick,
        darkUntil,
        found);
  }

  Figure dressedAs(@Nullable Costume next) {
    return new Figure(
        player, seeks, walker, lookX, lookY, step, allowance, next, movedAt, darkUntil, found);
  }

  Figure withoutLightUntil(int tick) {
    return new Figure(
        player, seeks, walker, lookX, lookY, step, allowance, costume, movedAt, tick, found);
  }

  /** Keeps the costume, so that the end of the half can show what it was. */
  Figure caught() {
    return new Figure(
        player, seeks, walker, lookX, lookY, step, allowance, costume, movedAt, darkUntil, true);
  }

  Figure atTheFirstTick() {
    return new Figure(player, seeks, walker, lookX, lookY, step, allowance, costume, 0, 0, found);
  }
}
