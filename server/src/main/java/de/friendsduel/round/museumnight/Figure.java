package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.walking.StepAllowance;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;

/**
 * A sneaker or a guard in the museum.
 *
 * @param lookX where the figure walked last and where a torch shines, from -100 to 100
 * @param step the number of the last step counted, so that the device knows which are still open
 * @param movedAt the tick of the last movement
 * @param hangingSince the tick at which a sneaker began to take a picture down, or -1
 * @param lit for how many ticks a torch has had this sneaker
 * @param outUntil the tick at which a caught sneaker may go on
 */
record Figure(
    Nickname player,
    boolean guards,
    Walker walker,
    int lookX,
    int lookY,
    long step,
    StepAllowance allowance,
    int movedAt,
    int hangingSince,
    int lit,
    int outUntil) {

  static final int NOT_HANGING = -1;

  static Figure at(WorldPlace place, Nickname player, boolean guards, Instant now) {
    return new Figure(
        player,
        guards,
        new Walker(place.x(), place.y()),
        0,
        guards ? Walker.FULL_SPEED : -Walker.FULL_SPEED,
        0,
        StepAllowance.full(now),
        0,
        NOT_HANGING,
        0,
        0);
  }

  boolean sneaks() {
    return !guards;
  }

  boolean isOut(int tick) {
    return tick < outUntil;
  }

  boolean isHanging() {
    return hangingSince != NOT_HANGING;
  }

  /**
   * Takes one step. A step that comes too fast is counted without moving, so that the device sees
   * where the figure really stands.
   */
  Figure walked(Command.Walk walk, double pace, int tick, Instant at) {
    StepAllowance filled = allowance.filledUp(at);
    boolean stands = walk.x() == 0 && walk.y() == 0;
    if (isOut(tick) || stands || !filled.allowsAStep()) {
      return new Figure(
          player,
          guards,
          walker,
          lookX,
          lookY,
          walk.step(),
          filled,
          movedAt,
          hangingSince,
          lit,
          outUntil);
    }
    return new Figure(
        player,
        guards,
        walker.step(walk.x(), walk.y(), pace, Museum.FLOOR),
        walk.x(),
        walk.y(),
        walk.step(),
        filled.afterAStep(),
        tick,
        NOT_HANGING,
        lit,
        outUntil);
  }

  Figure hangingFrom(int tick) {
    return new Figure(
        player, guards, walker, lookX, lookY, step, allowance, movedAt, tick, lit, outUntil);
  }

  Figure lit(int ticks) {
    return new Figure(
        player,
        guards,
        walker,
        lookX,
        lookY,
        step,
        allowance,
        movedAt,
        hangingSince,
        ticks,
        outUntil);
  }

  Figure caughtAndBackAt(WorldPlace exit, int tick) {
    return new Figure(
        player,
        guards,
        new Walker(exit.x(), exit.y()),
        0,
        -Walker.FULL_SPEED,
        step,
        allowance,
        movedAt,
        NOT_HANGING,
        0,
        tick);
  }
}
