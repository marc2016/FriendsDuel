package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.snowballfight.SnowballFightEffect.BigHit;
import de.friendsduel.round.snowballfight.SnowballFightEffect.GiantCaught;
import de.friendsduel.round.snowballfight.SnowballFightEffect.SnowballEnded;
import de.friendsduel.round.snowballfight.SnowballFightEffect.ThrowerChanged;
import de.friendsduel.round.snowballfight.SnowballFightEffect.WallFell;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.SplittableRandom;
import org.jspecify.annotations.Nullable;

/** Lets balls start, moves them on and works out what they hit. */
final class Flight {

  /** Between these parts of its way to the ground a ball falls apart, if it does. */
  private static final double SOONEST = 0.2;

  private static final double LATEST = 0.85;

  private SnowballFight round;
  private final List<RoundEffect> effects = new ArrayList<>();

  private Flight(SnowballFight round) {
    this.round = round;
  }

  record Moved(SnowballFight round, List<RoundEffect> effects) {}

  static Snowball started(
      SnowballFight round, Thrower thrower, SnowballCommand.Throw aimed, int time) {
    double rise = Math.toRadians(aimed.rise() / 10.0);
    double aside = Math.toRadians(aimed.aside() / 10.0);
    double speed = speedOf(aimed.power());
    double along = Math.cos(rise) * speed;
    double speedUp = Math.sin(rise) * speed;
    int id = round.thrown();
    SplittableRandom chance = new SplittableRandom(round.seed() * 31 + id);
    boolean holds = chance.nextInt(100) >= aimed.kind().fallsApartPercent();
    int way = Snowball.flightMillis(SnowballFightRules.HAND_HEIGHT, speedUp);
    return new Snowball(
        id,
        thrower.player().value(),
        thrower.team(),
        aimed.kind(),
        time,
        thrower.walk().xAt(time),
        thrower.walk().zAt(time),
        SnowballFightRules.HAND_HEIGHT,
        round.direction(thrower.team()) * Math.cos(aside) * along,
        Math.sin(aside) * along,
        speedUp,
        holds ? null : time + (int) (way * chance.nextDouble(SOONEST, LATEST)));
  }

  static double speedOf(int power) {
    return SnowballFightRules.SLOWEST
        + (SnowballFightRules.FASTEST - SnowballFightRules.SLOWEST)
            * power
            / SnowballFightRules.FULL_POWER;
  }

  /** Moves all balls on by one tick. */
  static Moved nextTick(SnowballFight before) {
    int from = before.tick() * SnowballFightRules.TICK_MILLIS;
    Flight flight = new Flight(before.atTick(before.tick() + 1));
    for (Snowball ball : before.flying()) {
      flight.move(ball, from);
    }
    return new Moved(flight.round, List.copyOf(flight.effects));
  }

  private void move(Snowball ball, int from) {
    int to = from + SnowballFightRules.TICK_MILLIS;
    // A ball whose throw arrived late still has its whole way checked.
    int first = Math.min(from, Math.max(ball.thrownAt(), from - SnowballFightRules.LATEST_MILLIS));
    for (int time = first; time < to; time += SnowballFightRules.STEP_MILLIS) {
      int ended = time;
      if (time > ball.thrownAt() && endsAt(ball, time)) {
        round =
            round.withoutBall(ball).changing(throwerOf(ball), thrower -> thrower.released(ended));
        return;
      }
    }
  }

  private boolean endsAt(Snowball ball, int time) {
    Snowball.Place place = ball.at(time);
    if (ball.fallsApartAt() != null && time >= ball.fallsApartAt()) {
      return ended(ball, SnowballEnd.FELL_APART, time, place, null, 0, null, null);
    }
    Optional<Thrower> target =
        round.throwers().stream()
            .filter(
                thrower -> thrower.team() != ball.team() && thrower.isTouchedBy(ball, place, time))
            .findFirst();
    if (target.isPresent()) {
      return hits(ball, time, place, target.get());
    }
    Optional<GiantBalloon> balloon =
        round.balloons().stream().filter(each -> each.isHitBy(ball, place, time)).findFirst();
    if (balloon.isPresent()) {
      return catches(ball, time, place, balloon.get());
    }
    Optional<SnowWall> wall =
        round.walls().stream()
            .filter(each -> each.team() != ball.team() && each.isTouchedBy(ball, place))
            .findFirst();
    if (wall.isPresent()) {
      return damages(ball, time, place, wall.get());
    }
    return place.height() <= 0 && ended(ball, SnowballEnd.GROUND, time, place, null, 0, null, null);
  }

  private boolean hits(Snowball ball, int time, Snowball.Place place, Thrower target) {
    if (target.isSafeAt(time)) {
      return ended(ball, SnowballEnd.HARMLESS, time, place, target, 0, null, null);
    }
    int points = ball.kind().points();
    round =
        round
            .changing(target.player(), hit -> hit.hitBy(ball.kind(), time))
            .changing(throwerOf(ball), by -> by.rewarded(points));
    ended(ball, SnowballEnd.HIT, time, place, target, points, null, null);
    tellChange(target.player());
    tellChange(throwerOf(ball));
    if (ball.kind().isBig()) {
      tell(new BigHit(ball.nickname(), ball.team(), target.player().value()));
    }
    return true;
  }

  private boolean catches(Snowball ball, int time, Snowball.Place place, GiantBalloon balloon) {
    round = round.withCaught(balloon).changing(throwerOf(ball), Thrower::withGiant);
    ended(ball, SnowballEnd.BALLOON, time, place, null, 0, null, balloon.id());
    tellChange(throwerOf(ball));
    tell(new GiantCaught(ball.nickname(), ball.team()));
    return true;
  }

  private boolean damages(Snowball ball, int time, Snowball.Place place, SnowWall wall) {
    SnowWall damaged = wall.damagedBy(ball.kind());
    round = round.withWall(damaged);
    ended(ball, SnowballEnd.WALL, time, place, null, 0, damaged, null);
    if (damaged.left() == 0) {
      tell(new WallFell(wall.team()));
    }
    return true;
  }

  private static Nickname throwerOf(Snowball ball) {
    return new Nickname(ball.nickname());
  }

  private boolean ended(
      Snowball ball,
      SnowballEnd end,
      int time,
      Snowball.Place place,
      @Nullable Thrower target,
      int points,
      @Nullable SnowWall wall,
      @Nullable Integer balloon) {
    tell(
        new SnowballEnded(
            ball.id(),
            end,
            time,
            place.x(),
            place.z(),
            place.height(),
            target == null ? null : target.player().value(),
            points,
            wall,
            balloon));
    return true;
  }

  private void tellChange(Nickname player) {
    round.thrower(player).ifPresent(thrower -> tell(new ThrowerChanged(SeenThrower.of(thrower))));
  }

  private <E extends Record & SnowballFightEffect> void tell(E effect) {
    effects.add(new ForEveryone(effect));
  }
}
