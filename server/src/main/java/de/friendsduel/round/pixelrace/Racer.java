package de.friendsduel.round.pixelrace;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * One player in the race.
 *
 * @param number the place at the start and the colour of the car
 * @param steer where it is steered now: -1, 0 or 1
 * @param waiting steering that counts only from a later tick on
 * @param steeredFor the tick named by the last steering
 * @param margin how many ticks before its time the last steering came; negative if it came late
 * @param extraSince the tick in which the car got its extra
 * @param turbo for how many more ticks the turbo runs; {@code slip}, {@code spin} and {@code safe}
 *     likewise
 * @param finished the place in the finish, or 0 on the road
 */
record Racer(
    Nickname player,
    Team team,
    int number,
    Car car,
    int steer,
    List<Command.Steer> waiting,
    int steeredFor,
    int margin,
    @Nullable Extra extra,
    int extraSince,
    int turbo,
    int slip,
    int spin,
    int safe,
    boolean bubble,
    int finished) {

  static Racer atTheStart(Nickname player, Team team, int number, Road road, double depth) {
    int row = number / RaceRules.ROW;
    double beside = (number % RaceRules.ROW - 1) * RaceRules.ROW_WIDTH;
    Car car = Car.onRoad(road, -(row + 1) * depth, beside);
    return new Racer(player, team, number, car, 0, List.of(), 0, 0, null, 0, 0, 0, 0, 0, false, 0);
  }

  boolean isRacing() {
    return finished == 0;
  }

  Racer steered(Command.Steer command, int now) {
    Command.Steer believed =
        new Command.Steer(
            Math.min(command.tick(), now + RaceRules.MOST_AHEAD), command.direction());
    return new Racer(
        player,
        team,
        number,
        car,
        steer,
        Stream.concat(waiting.stream(), Stream.of(believed)).toList(),
        command.tick(),
        Math.clamp((long) command.tick() - now, -99, 99),
        extra,
        extraSince,
        turbo,
        slip,
        spin,
        safe,
        bubble,
        finished);
  }

  /** Takes the steering that counts in this tick. */
  Racer steeringAt(int tick) {
    int next =
        waiting.stream()
            .filter(command -> command.tick() <= tick)
            .reduce((earlier, later) -> later)
            .map(Command.Steer::direction)
            .orElse(steer);
    return new Racer(
        player,
        team,
        number,
        car,
        next,
        waiting.stream().filter(command -> command.tick() > tick).toList(),
        steeredFor,
        margin,
        extra,
        extraSince,
        turbo,
        slip,
        spin,
        safe,
        bubble,
        finished);
  }

  Car.Drive drive() {
    return new Car.Drive(steer, turbo > 0, slip > 0, spin > 0);
  }

  /** After a tick, in which everything that lasts for a while gets shorter. */
  Racer drivenTo(Car next) {
    return new Racer(
        player,
        team,
        number,
        next,
        steer,
        waiting,
        steeredFor,
        margin,
        extra,
        extraSince,
        Math.max(0, turbo - 1),
        Math.max(0, slip - 1),
        Math.max(0, spin - 1),
        Math.max(0, safe - 1),
        bubble,
        finished);
  }

  Racer at(Car place) {
    return new Racer(
        player,
        team,
        number,
        place,
        steer,
        waiting,
        steeredFor,
        margin,
        extra,
        extraSince,
        turbo,
        slip,
        spin,
        safe,
        bubble,
        finished);
  }

  Racer with(@Nullable Extra next, int tick) {
    return new Racer(
        player,
        team,
        number,
        car,
        steer,
        waiting,
        steeredFor,
        margin,
        next,
        tick,
        turbo,
        slip,
        spin,
        safe,
        bubble,
        finished);
  }

  Racer withTurbo() {
    return status(RaceRules.TURBO_TICKS, slip, spin, safe, bubble);
  }

  Racer withBubble() {
    return status(turbo, slip, spin, safe, true);
  }

  Racer hitBy(Extra trap) {
    if (bubble) {
      return status(turbo, slip, spin, RaceRules.SAFE_TICKS, false);
    }
    return trap == Extra.OEL
        ? status(0, RaceRules.SLIP_TICKS, 0, RaceRules.SLIP_TICKS + RaceRules.SAFE_TICKS, false)
        : status(0, 0, RaceRules.SPIN_TICKS, RaceRules.SPIN_TICKS + RaceRules.SAFE_TICKS, false);
  }

  private Racer status(int turbo, int slip, int spin, int safe, boolean bubble) {
    return new Racer(
        player,
        team,
        number,
        car,
        steer,
        waiting,
        steeredFor,
        margin,
        extra,
        extraSince,
        turbo,
        slip,
        spin,
        safe,
        bubble,
        finished);
  }

  Racer finishedAs(int place) {
    return new Racer(
        player,
        team,
        number,
        car,
        steer,
        List.of(),
        steeredFor,
        margin,
        null,
        0,
        0,
        0,
        0,
        0,
        false,
        place);
  }
}
