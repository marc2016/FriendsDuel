package de.friendsduel.round.museumnight;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.museumnight.MuseumNightPhase.Playing;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * How a bot sneaks, guards and turns the cameras. It takes one step in every tick, like a device.
 *
 * <p>A bot of the watching team only uses what its team may see. A sneaking bot sees the lights, as
 * a player does.
 */
final class MuseumNightBot {

  private static final double THERE = 14;
  private static final double DETOUR_FOR_A_SECOND_PICTURE = 170;
  private static final double OWN_TASTE = 160;
  private static final int BELOW_THE_WALL = 10;
  private static final double SEES_A_GUARD_WITHIN = 170;
  private static final double AHEAD = 36;
  private static final int WAYS_TO_FLEE = 12;
  private static final int LAST_TICKS = 10 * MuseumNightRules.TICKS_PER_SECOND;

  private static final int TICKS_AT_A_SPOT = 90;
  private static final int TICKS_AFTER_AN_ALARM = 80;
  private static final int TICKS_PER_LOOK = 30;
  private static final double CLOSE_ENOUGH = 45;
  private static final double TURN_PER_TICK = 0.2;
  private static final int SPEED_WHILE_TURNING = 8;

  private static final int TICKS_AT_A_CAMERA = 9 * MuseumNightRules.TICKS_PER_SECOND;
  private static final int TICKS_TO_REACT = 10;
  private static final double AIMED = 3;

  private final MuseumNight round;
  private final Nickname me;
  private final BotLevel level;

  private MuseumNightBot(MuseumNight round, Nickname me, BotLevel level) {
    this.round = round;
    this.me = me;
    this.level = level;
  }

  static Optional<BotMove> move(MuseumNight round, Nickname bot, BotLevel level) {
    if (!(round.phase() instanceof Playing) || round.tick() == 0) {
      return Optional.empty();
    }
    MuseumNightBot player = new MuseumNightBot(round, bot, level);
    Optional<Operator> operator = round.operatorOf(bot);
    if (operator.isPresent()) {
      return player.watch(operator.get());
    }
    return round
        .figureOf(bot)
        .filter(figure -> figure.movedAt() < round.tick() && !figure.isOut(round.tick()))
        .flatMap(figure -> figure.guards() ? player.guard(figure) : player.sneak(figure));
  }

  // Sneaking

  private Optional<BotMove> sneak(Figure figure) {
    int carried = round.carriedBy(me);
    if (carried > 0
        && !round.powerCut()
        && figureIsOnCamera(figure)
        && dice("power", round.tick() / TICKS_PER_LOOK).chance(level.hitChance() * 0.3)) {
      return act("power");
    }
    Optional<Figure> danger = guardToFleeFrom(figure);
    if (danger.isPresent()) {
      return fleeFrom(danger.get(), figure);
    }
    if (figure.isHanging()) {
      return Optional.empty();
    }
    WorldPlace exit = nearest(figure, Museum.MUSEUM.exits());
    Optional<WorldPlace> picture =
        carried < MuseumNightRules.MOST_CARRIED ? next(figure) : Optional.empty();
    boolean bringsOut =
        picture.isEmpty()
            || (carried > 0
                && (ticksLeft() < LAST_TICKS
                    || way(figure, picture.get()) > DETOUR_FOR_A_SECOND_PICTURE));
    WorldPlace goal = bringsOut ? exit : picture.get();
    if (distance(figure, goal) > THERE) {
      return walkTo(figure, goal);
    }
    return bringsOut || MuseumTick.pictureInReach(round, figure).isEmpty()
        ? Optional.empty()
        : act("hang", "on");
  }

  private boolean figureIsOnCamera(Figure figure) {
    return round.hasPower()
        && round.cameras().stream().anyMatch(camera -> Light.of(camera).reaches(figure));
  }

  private int ticksLeft() {
    return round.settings().halfSeconds() * MuseumNightRules.TICKS_PER_SECOND - round.tick();
  }

  /** The floor before a picture not far away. Every bot has a taste of its own, so they spread. */
  private Optional<WorldPlace> next(Figure figure) {
    return round.pictures().stream()
        .filter(Picture::hangs)
        .min(
            Comparator.comparingDouble(picture ->
                way(figure, before(picture))
                    + dice("taste", picture.place()).fraction() * OWN_TASTE))
        .map(MuseumNightBot::before);
  }

  private static WorldPlace before(Picture picture) {
    return new WorldPlace(picture.hook().x(), picture.hook().y() + BELOW_THE_WALL);
  }

  /** A good bot goes out of the way of a guard before the light has it. */
  private Optional<Figure> guardToFleeFrom(Figure figure) {
    if (Museum.isOnTheMat(figure.walker()) && round.carriedBy(me) == 0) {
      return Optional.empty();
    }
    boolean careful = dice("careful", round.tick() / TICKS_PER_LOOK).hits();
    return round.guarding().stream()
        .filter(guard ->
            Sight.torchOf(round, guard).reaches(figure)
                ? figure.lit() > 4 * level.slowness()
                : careful && comesCloser(guard, figure))
        .min(Comparator.comparingDouble(guard -> distance(figure, guard.walker().place())));
  }

  private static boolean comesCloser(Figure guard, Figure figure) {
    double byX = figure.walker().x() - guard.walker().x();
    double byY = figure.walker().y() - guard.walker().y();
    double distance = Math.hypot(byX, byY);
    double look = Math.hypot(guard.lookX(), guard.lookY());
    return distance < SEES_A_GUARD_WITHIN
        && (byX * guard.lookX() + byY * guard.lookY()) / (distance * look) > 0.8
        && new Light(
                guard.walker().x(),
                guard.walker().y(),
                0,
                SEES_A_GUARD_WITHIN,
                0,
                SEES_A_GUARD_WITHIN)
            .reaches(figure);
  }

  /** Where it is darkest and farthest from the guard. */
  private Optional<BotMove> fleeFrom(Figure guard, Figure figure) {
    Light light = Sight.torchOf(round, guard);
    return IntStream.range(0, WAYS_TO_FLEE)
        .mapToObj(way -> way * 2 * Math.PI / WAYS_TO_FLEE)
        .max(
            Comparator.comparingDouble(angle -> {
              double x = figure.walker().x() + Math.cos(angle) * AHEAD;
              double y = figure.walker().y() + Math.sin(angle) * AHEAD;
              boolean free =
                  Museum.WAYS.freePlaceAt((int) Math.round(x), (int) Math.round(y)).isPresent();
              return Math.hypot(x - guard.walker().x(), y - guard.walker().y())
                  + (light.reaches(x, y) ? 0 : 60)
                  - (free ? 0 : 200);
            }))
        .flatMap(angle -> walk(figure, Math.cos(angle), Math.sin(angle), Walker.FULL_SPEED));
  }

  // Guarding

  private Optional<BotMove> guard(Figure figure) {
    boolean attentive =
        dice("attentive", round.tick() / TICKS_PER_LOOK).chance(0.3 + level.hitChance());
    Optional<Figure> seen =
        attentive
            ? round.sneaking().stream()
                .filter(sneaker -> Sight.isSeen(round, sneaker))
                .filter(sneaker -> !Museum.isOnTheMat(sneaker.walker()))
                .min(Comparator.comparingDouble(sneaker -> way(figure, sneaker.walker().place())))
            : Optional.empty();
    if (seen.isPresent()) {
      return goFor(figure, seen.get());
    }
    Spotted alarm = round.spotted();
    boolean follows =
        alarm != null
            && round.tick() - alarm.tick() < TICKS_AFTER_AN_ALARM
            && dice("follow", alarm.tick()).chance(0.2 + level.hitChance());
    return goAndLookAround(figure, follows ? alarm.place() : spot());
  }

  /** Close by it only turns, so that the light stays on the sneaker. */
  private Optional<BotMove> goFor(Figure figure, Figure sneaker) {
    WorldPlace place = sneaker.walker().place();
    boolean close =
        distance(figure, place) < CLOSE_ENOUGH && Sight.torchOf(round, figure).reaches(sneaker);
    return close
        ? walk(
            figure,
            place.x() - figure.walker().x(),
            place.y() - figure.walker().y(),
            SPEED_WHILE_TURNING)
        : walkTo(figure, place);
  }

  private WorldPlace spot() {
    Stream<WorldPlace> rooms =
        Museum.MUSEUM.rooms().stream()
            .map(room ->
                new WorldPlace(room.x() + room.width() / 2, room.y() + room.height() * 2 / 5));
    List<WorldPlace> spots = Stream.concat(rooms, Museum.MUSEUM.exits().stream()).toList();
    return dice("spot", round.tick() / TICKS_AT_A_SPOT).oneOf(spots);
  }

  private Optional<BotMove> goAndLookAround(Figure figure, WorldPlace place) {
    if (distance(figure, place) > CLOSE_ENOUGH) {
      return walkTo(figure, place);
    }
    double angle = round.tick() * TURN_PER_TICK;
    return walk(figure, Math.cos(angle), Math.sin(angle), SPEED_WHILE_TURNING);
  }

  // At the cameras

  private Optional<BotMove> watch(Operator operator) {
    if (!round.hasPower()) {
      return Optional.empty();
    }
    Camera camera = round.cameras().get(operator.camera());
    Light light = Light.of(camera);
    Optional<Figure> seen =
        round.sneaking().stream()
            .filter(sneaker -> !sneaker.isOut(round.tick()) && light.reaches(sneaker))
            .findFirst();
    if (seen.isPresent()) {
      boolean reacts =
          round.tick() >= operator.alarmAgainAt()
              && dice("react", round.tick()).chance(1 / (TICKS_TO_REACT * level.slowness()));
      return reacts ? act("alarm") : turn(operator, towards(camera, seen.get()));
    }
    int wanted = wantedCamera(operator);
    if (wanted != operator.camera()) {
      return act("camera", wanted);
    }
    boolean atTheEnd = Math.abs(camera.offset()) == MuseumNightRules.CAMERA_SWING;
    if (atTheEnd) {
      return turn(operator, -(int) Math.signum(camera.offset()));
    }
    return operator.turning() == 0 ? turn(operator, camera.sweeping()) : Optional.empty();
  }

  private int wantedCamera(Operator operator) {
    List<Integer> free = new ArrayList<>();
    for (Camera camera : round.cameras()) {
      if (round.operators().stream()
          .noneMatch(other -> other != operator && other.camera() == camera.number())) {
        free.add(camera.number());
      }
    }
    int wanted =
        dice("camera", round.tick() / TICKS_AT_A_CAMERA)
            .oneOf(IntStream.range(0, round.cameras().size()).boxed().toList());
    return free.contains(wanted) ? wanted : operator.camera();
  }

  private static int towards(Camera camera, Figure sneaker) {
    Museum.Mount mount = camera.mount();
    double wanted = Math.atan2(sneaker.walker().y() - mount.y(), sneaker.walker().x() - mount.x());
    double turned = wanted - camera.angle();
    double degrees = Math.toDegrees(Math.atan2(Math.sin(turned), Math.cos(turned)));
    return Math.abs(degrees) < AIMED ? 0 : (int) Math.signum(degrees);
  }

  private Optional<BotMove> turn(Operator operator, int direction) {
    return operator.turning() == direction ? Optional.empty() : act("turn", direction);
  }

  // Moves

  private Optional<BotMove> walkTo(Figure figure, WorldPlace goal) {
    WorldPlace next = Museum.WAYS.next(figure.walker(), goal);
    return walk(
        figure, next.x() - figure.walker().x(), next.y() - figure.walker().y(), Walker.FULL_SPEED);
  }

  private Optional<BotMove> walk(Figure figure, double byX, double byY, int speed) {
    double length = Math.hypot(byX, byY);
    int x = length == 0 ? 0 : Math.toIntExact(Math.round(byX / length * speed));
    int y = length == 0 ? 0 : Math.toIntExact(Math.round(byY / length * speed));
    return x == 0 && y == 0
        ? Optional.empty()
        : Optional.of(
            BotMove.suggest(
                "walk %d %d %d %d".formatted(round.half(), figure.step() + 1, x, y),
                onceAStepIsAllowed(figure)));
  }

  /** After a dropout of the server the bot waits like a device until it may walk again. */
  private Instant onceAStepIsAllowed(Figure figure) {
    return figure.allowance().allowsAStep()
        ? round.now()
        : figure.allowance().filled().plusMillis(1000 / MuseumNightRules.TICKS_PER_SECOND);
  }

  private Optional<BotMove> act(String command, Object... details) {
    StringBuilder text = new StringBuilder(command).append(' ').append(round.half());
    for (Object detail : details) {
      text.append(' ').append(detail);
    }
    return Optional.of(BotMove.suggest(text.toString(), round.now()));
  }

  // Moments that follow each other have hashes next to each other, for which BotDice would draw
  // nearly the same chance; the factor spreads them.
  private BotDice dice(Object... moment) {
    Object[] all = {round.seed(), round.half(), me.value(), moment};
    return BotDice.of(level, Arrays.deepHashCode(all) * 0x9E3779B9);
  }

  private static WorldPlace nearest(Figure figure, List<WorldPlace> places) {
    return places.stream()
        .min(Comparator.comparingDouble(place -> way(figure, place)))
        .orElseThrow();
  }

  private static double way(Figure figure, WorldPlace goal) {
    return Museum.WAYS.length(figure.walker().place(), goal);
  }

  private static double distance(Figure figure, WorldPlace place) {
    return Math.hypot(place.x() - figure.walker().x(), place.y() - figure.walker().y());
  }
}
