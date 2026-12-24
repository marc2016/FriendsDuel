package de.friendsduel.round.hideandseek;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Hiding;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Seeking;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.Ways;
import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * How a bot hides and seeks. It takes one step in every tick, like a device.
 *
 * <p>A seeking bot only uses what a player in its place could see or hear: what its own torch
 * lights, the last giggle and hiders who run. Whether it notices that a thing in the light is a
 * costume is up to its level.
 */
final class HideAndSeekBot {

  private static final double THERE = 2;
  private static final int NEAR_THE_START = 150;
  private static final int FROM_THINGS = 40;
  private static final double SHARE_OF_THE_TIME_TO_HIDE = 0.8;
  private static final int PLACES_TO_CHOOSE_FROM = 6;
  private static final int MOST_TRIES = 200;

  private static final int TICKS_BEFORE_MOVING_ON = 20;
  private static final int TICKS_OF_SLIDING = 80;
  private static final int TICKS_OF_RUNNING = 30;
  private static final double SEEKER_IS_NEAR = 180;
  private static final int TICKS_OF_COURAGE = 100;

  private static final int TICKS_PER_LOOK = 60;
  private static final int TICKS_AFTER_A_GIGGLE = 200;
  private static final double HEARS_STEPS_WITHIN = 400;
  private static final double CATCHES_WITHIN = 50;
  private static final double STANDS_BEFORE_IT = 30;
  private static final int BETWEEN_LOOKOUTS = 150;
  private static final double DETOUR = 1.25;
  private static final int TICKS_TO_REACT = 8;
  private static final int TICKS_TO_LOOK_AROUND = 12;
  private static final double TURN_PER_TICK = 0.25;
  private static final int SPEED_WHILE_TURNING = 10;

  private final HideAndSeek round;
  private final Figure me;
  private final BotLevel level;

  private HideAndSeekBot(HideAndSeek round, Figure me, BotLevel level) {
    this.round = round;
    this.me = me;
    this.level = level;
  }

  static Optional<BotMove> move(HideAndSeek round, Nickname bot, BotLevel level) {
    boolean seeking = round.phase() instanceof Seeking;
    if (!seeking && !(round.phase() instanceof Hiding)) {
      return Optional.empty();
    }
    return round
        .figureOf(bot)
        .filter(figure -> !figure.found() && figure.movedAt() < round.tick())
        .filter(figure -> seeking || !figure.seeks())
        .map(figure -> new HideAndSeekBot(round, figure, level))
        .flatMap(player -> {
          if (player.me.seeks()) {
            return player.seek();
          }
          return seeking ? player.stayHidden() : player.hide();
        });
  }

  // Hiding

  private Optional<BotMove> hide() {
    WorldPlace place = hidingPlace();
    if (distanceTo(place) > THERE) {
      return me.costume() == null ? walkTo(place) : dress("NONE");
    }
    return me.costume() == null && wearsACostume() ? dress(costume().name()) : Optional.empty();
  }

  private Optional<BotMove> stayHidden() {
    if (me.costume() == null && wearsACostume()) {
      return dress(costume().name());
    }
    Optional<Figure> seeker =
        round.seeking().stream()
            .filter(each -> distanceTo(each) < SEEKER_IS_NEAR)
            .min(Comparator.comparingDouble(this::distanceTo));
    if (seeker.isPresent()) {
      return runFrom(seeker.get());
    }
    return moveOnAfterAGiggle();
  }

  /** A hider without a costume may lose its nerve in the light; a costume keeps still. */
  private Optional<BotMove> runFrom(Figure seeker) {
    boolean runs =
        me.costume() == null
            && Torch.lights(seeker, round.tick(), me.walker().x(), me.walker().y())
            && round.tick() % TICKS_OF_COURAGE < TICKS_OF_COURAGE / 2
            && dice("run", round.tick() / TICKS_OF_COURAGE).chance(0.5);
    return runs
        ? walkTowards(me.walker().x() - seeker.walker().x(), me.walker().y() - seeker.walker().y())
        : Optional.empty();
  }

  /** The giggle has told the hiding place, so a good bot slides on a little. */
  private Optional<BotMove> moveOnAfterAGiggle() {
    int giggle = round.tick() / HideAndSeekRules.GIGGLE_TICKS;
    int since = round.tick() % HideAndSeekRules.GIGGLE_TICKS - TICKS_BEFORE_MOVING_ON;
    int lasting = me.costume() == null ? TICKS_OF_RUNNING : TICKS_OF_SLIDING;
    BotDice dice = dice("move on", giggle);
    if (giggle == 0 || since < 0 || since >= lasting || !dice.hits()) {
      return Optional.empty();
    }
    double angle = dice.fraction() * 2 * Math.PI;
    return walkTowards(Math.cos(angle) * Walker.STEP, Math.sin(angle) * Walker.STEP);
  }

  private boolean wearsACostume() {
    return dice("costume").chance(level.hitChance() + 0.15);
  }

  private Costume costume() {
    return dice("kind of costume").oneOf(List.of(Costume.values()));
  }

  /** A free place in reach. The better the bot, the farther it goes from where everybody starts. */
  private WorldPlace hidingPlace() {
    WorldMap map = round.world();
    Ways ways = World.waysIn(map);
    WorldEdge edge = map.edge();
    double reach =
        round.settings().hideSeconds()
            * HideAndSeekRules.TICKS_PER_SECOND
            * Walker.STEP
            * SHARE_OF_THE_TIME_TO_HIDE;
    BotDice dice = dice("place");
    List<WorldPlace> places = new ArrayList<>();
    for (int tries = 0; tries < MOST_TRIES && places.size() < PLACES_TO_CHOOSE_FROM; tries++) {
      int x = between(edge.left(), map.width() - edge.right(), dice);
      int y = between(edge.top(), map.height() - edge.bottom(), dice);
      ways.freePlaceAt(x, y)
          .filter(place -> fromTheStart(place) >= NEAR_THE_START)
          .filter(place ->
              round.things().stream()
                  .allMatch(thing ->
                      Math.hypot(thing.x() - place.x(), thing.y() - place.y()) >= FROM_THINGS))
          .filter(place -> ways.length(place, map.start()) <= reach)
          .ifPresent(places::add);
    }
    if (places.isEmpty()) {
      return map.start();
    }
    places.sort(Comparator.comparingDouble(HideAndSeekBot::fromTheStart));
    int farthest = places.size() - 1;
    return places.get(
        Math.toIntExact(Math.round(farthest * level.hitChance() * (0.5 + 0.5 * dice.fraction()))));
  }

  private static int between(int from, int to, BotDice dice) {
    return from + (int) (dice.fraction() * (to - from));
  }

  private static double fromTheStart(WorldPlace place) {
    WorldPlace start = World.MAP.start();
    return Math.hypot(place.x() - start.x(), place.y() - start.y());
  }

  // Seeking

  private Optional<BotMove> seek() {
    if (me.hasLight(round.tick())) {
      Optional<Figure> suspect =
          round.hidden().stream()
              .filter(Figure::hides)
              .filter(this::isInMyLight)
              .filter(this::isNoticed)
              .min(Comparator.comparingDouble(this::distanceTo));
      if (suspect.isPresent()) {
        return goFor(suspect.get());
      }
      if (round.things().stream().anyMatch(this::isMistakenForACostume)) {
        return act("catch");
      }
    }
    Optional<WorldPlace> heard = heard();
    return goAndLookAround(heard.orElseGet(this::lookout));
  }

  private Optional<BotMove> goFor(Figure suspect) {
    double distance = distanceTo(suspect);
    if (distance < CATCHES_WITHIN
        && dice("react", round.tick()).chance(1 / (TICKS_TO_REACT * level.slowness()))) {
      return act("catch");
    }
    return distance > STANDS_BEFORE_IT ? walkTo(placeOf(suspect)) : Optional.empty();
  }

  /**
   * A figure catches the eye at the next look. For one thing too many the bot has one chance until
   * the next giggle.
   */
  private boolean isNoticed(Figure hider) {
    String name = hider.player().value();
    return hider.costume() == null
        ? dice("figure", name, round.tick() / TICKS_PER_LOOK).chance(level.hitChance() + 0.15)
        : dice("costume seen", name, round.tick() / HideAndSeekRules.GIGGLE_TICKS)
            .chance(Math.pow(level.hitChance(), 3));
  }

  private boolean isMistakenForACostume(Thing thing) {
    return Math.hypot(thing.x() - me.walker().x(), thing.y() - me.walker().y()) < CATCHES_WITHIN
        && Torch.lights(me, round.tick(), thing.x(), thing.y())
        && dice("doubt", thing.x(), thing.y(), me.darkUntil())
            .chance((1 - level.hitChance()) * 0.15);
  }

  /** Steps in the dark, or where the last giggle came from. */
  private Optional<WorldPlace> heard() {
    int giggle = round.tick() / HideAndSeekRules.GIGGLE_TICKS;
    if (!dice("hear", giggle).hits()) {
      return Optional.empty();
    }
    Optional<WorldPlace> steps =
        round.hidden().stream()
            .filter(Figure::hides)
            .filter(hider -> hider.costume() == null && hider.movedAt() > 0)
            .filter(hider -> round.tick() - hider.movedAt() < HideAndSeekRules.RUSTLE_TICKS)
            .filter(hider -> distanceTo(hider) < HEARS_STEPS_WITHIN)
            .min(Comparator.comparingDouble(this::distanceTo))
            .map(HideAndSeekBot::placeOf);
    if (steps.isPresent() || round.tick() % HideAndSeekRules.GIGGLE_TICKS >= TICKS_AFTER_A_GIGGLE) {
      return steps;
    }
    return round.giggles().stream().min(Comparator.comparingDouble(this::distanceTo));
  }

  /** Where the bot looks right now on its tour through the world. */
  private WorldPlace lookout() {
    List<WorldPlace> open = lookouts();
    BotDice dice = dice("tour");
    WorldPlace place = World.MAP.start();
    double arrival = 0;
    while (!open.isEmpty()) {
      WorldPlace from = place;
      // The first way leads anywhere, so that the seekers of a team spread out.
      place =
          arrival == 0 || !dice.chance(level.hitChance() + 0.1)
              ? dice.oneOf(open)
              : open.stream()
                  .min(Comparator.comparingDouble(each -> distance(from, each)))
                  .orElseThrow();
      open.remove(place);
      arrival +=
          distance(from, place) * DETOUR / Walker.STEP + TICKS_TO_LOOK_AROUND * level.slowness();
      if (round.tick() < arrival) {
        return place;
      }
    }
    return place;
  }

  private List<WorldPlace> lookouts() {
    WorldMap map = round.world();
    WorldEdge edge = map.edge();
    Ways ways = World.waysIn(map);
    List<WorldPlace> places = new ArrayList<>();
    int half = BETWEEN_LOOKOUTS / 2;
    for (int y = edge.top() + half; y < map.height() - edge.bottom(); y += BETWEEN_LOOKOUTS) {
      for (int x = edge.left() + half; x < map.width() - edge.right(); x += BETWEEN_LOOKOUTS) {
        ways.freePlaceAt(x, y).ifPresent(places::add);
      }
    }
    return places;
  }

  private Optional<BotMove> goAndLookAround(WorldPlace place) {
    if (distanceTo(place) > STANDS_BEFORE_IT) {
      return walkTo(place);
    }
    double angle = round.tick() * TURN_PER_TICK;
    return walk(
        Math.toIntExact(Math.round(Math.cos(angle) * SPEED_WHILE_TURNING)),
        Math.toIntExact(Math.round(Math.sin(angle) * SPEED_WHILE_TURNING)));
  }

  private boolean isInMyLight(Figure hider) {
    return Torch.lights(me, round.tick(), hider.walker().x(), hider.walker().y());
  }

  // Moves

  private Optional<BotMove> walkTo(WorldPlace goal) {
    WorldPlace next = World.waysIn(round.world()).next(me.walker(), goal);
    return walkTowards(next.x() - me.walker().x(), next.y() - me.walker().y());
  }

  /** At full speed, except for the last step, which is as long as the rest of the way. */
  private Optional<BotMove> walkTowards(double byX, double byY) {
    double length = Math.max(Math.hypot(byX, byY), Walker.STEP);
    return walk(
        Math.toIntExact(Math.round(byX / length * Walker.FULL_SPEED)),
        Math.toIntExact(Math.round(byY / length * Walker.FULL_SPEED)));
  }

  private Optional<BotMove> walk(int x, int y) {
    return x == 0 && y == 0
        ? Optional.empty()
        : Optional.of(
            BotMove.suggest(
                "walk %d %d %d %d".formatted(round.half(), me.step() + 1, x, y),
                onceAStepIsAllowed()));
  }

  /** After a dropout of the server the bot waits like a device until it may walk again. */
  private Instant onceAStepIsAllowed() {
    return me.allowance().allowsAStep()
        ? round.now()
        : me.allowance().filled().plusMillis(1000 / HideAndSeekRules.TICKS_PER_SECOND);
  }

  private Optional<BotMove> dress(String costume) {
    return act("costume " + costume);
  }

  private Optional<BotMove> act(String command) {
    return Optional.of(BotMove.suggest(command, round.now()));
  }

  // Moments that follow each other have hashes next to each other, for which BotDice would draw
  // nearly the same chance; the factor spreads them.
  private BotDice dice(Object... moment) {
    Object[] all = {round.seed(), round.half(), me.player().value(), moment};
    return BotDice.of(level, Arrays.deepHashCode(all) * 0x9E3779B9);
  }

  private double distanceTo(Figure other) {
    return Math.hypot(other.walker().x() - me.walker().x(), other.walker().y() - me.walker().y());
  }

  private double distanceTo(WorldPlace place) {
    return Math.hypot(place.x() - me.walker().x(), place.y() - me.walker().y());
  }

  private static double distance(WorldPlace one, WorldPlace other) {
    return Math.hypot(one.x() - other.x(), one.y() - other.y());
  }

  private static WorldPlace placeOf(Figure figure) {
    return new WorldPlace(
        Math.toIntExact(Math.round(figure.walker().x())),
        Math.toIntExact(Math.round(figure.walker().y())));
  }
}
