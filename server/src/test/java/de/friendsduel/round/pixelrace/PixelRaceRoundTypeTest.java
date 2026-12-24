package de.friendsduel.round.pixelrace;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.pixelrace.PixelRaceEffect.CarFinished;
import de.friendsduel.round.pixelrace.PixelRaceEffect.CarHit;
import de.friendsduel.round.pixelrace.PixelRaceEffect.RaceStarted;
import de.friendsduel.round.pixelrace.PixelRacePhase.Over;
import de.friendsduel.round.pixelrace.PixelRacePhase.Racing;
import de.friendsduel.round.pixelrace.PixelRacePhase.Ready;
import de.friendsduel.round.pixelrace.PixelRacePhase.Result;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import tools.jackson.databind.json.JsonMapper;

class PixelRaceRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DENNIS = new Nickname("Dennis");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DENNIS));
  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final Instant GREEN = START.plus(RaceRules.READY);

  private final PixelRaceRoundType type = new PixelRaceRoundType();

  private PixelRace started(Map<Team, List<Nickname>> teams, long seed) {
    return type.start(
        new PixelRaceSettings(3, TrackId.WALDSEE), new RoundStart(teams, START, seed));
  }

  private PixelRace racing() {
    return after(started(TEAMS, 8), new TimeUp(GREEN));
  }

  private PixelRace after(PixelRace race, RoundEvent event) {
    return type.handle(race, event).state();
  }

  private PixelRace does(PixelRace race, Nickname player, String command) {
    return after(
        race,
        new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(command, null), race.now()));
  }

  private RoundStep<PixelRace> tick(PixelRace race) {
    return type.handle(race, new WakeUp(type.wakeUpAt(race).orElseThrow()));
  }

  private PixelRace ticks(PixelRace race, int times) {
    PixelRace now = race;
    for (int i = 0; i < times; i++) {
      now = tick(now).state();
    }
    return now;
  }

  private static Racer racer(PixelRace race, Nickname player) {
    return race.racer(player).orElseThrow();
  }

  /** The player drives in the middle of the road at full speed. */
  private static PixelRace onRoad(PixelRace race, Nickname player, double progress) {
    Car car = Car.onRoad(race.road(), progress, 0);
    return race.with(
        racer(race, player)
            .at(new Car(car.x(), car.y(), car.heading(), Car.TOP_SPEED, 0, progress)));
  }

  private static PixelRace holding(PixelRace race, Nickname player, Extra extra) {
    return race.with(racer(race, player).with(extra, race.tick()));
  }

  private static double fromTheMiddle(PixelRace race, Nickname player) {
    Car car = racer(race, player).car();
    return race.road().nearest(car.x(), car.y(), car.progress()).distance();
  }

  private static List<Record> contents(RoundStep<PixelRace> step) {
    return step.effects().stream().map(effect -> ((ForEveryone) effect).content()).toList();
  }

  /** Lets bots drive for everybody until the round is over. */
  private PixelRace drivenByBots(PixelRace start, Map<Nickname, BotLevel> bots) {
    PixelRace race = start;
    while (race.phase() instanceof Racing racing) {
      for (Map.Entry<Nickname, BotLevel> bot : bots.entrySet()) {
        for (int moves = 0; moves < 3; moves++) {
          Optional<BotMove> move = type.botMove(race, bot.getKey(), bot.getValue());
          if (move.isEmpty() || move.get().at().isAfter(race.now())) {
            break;
          }
          type.checkInput(race, bot.getKey(), move.get().action(), move.get().input());
          race =
              after(
                  race,
                  new PlayerActed(
                      bot.getKey(), move.get().action(), move.get().input(), race.now()));
        }
      }
      race =
          type.wakeUpAt(race).isPresent()
              ? tick(race).state()
              : after(race, new TimeUp(racing.timeLimit().end()));
    }
    return race;
  }

  @Test
  void isOfferedWithThreeLapsOnATrackDrawnByChance() {
    assertThat(type.id()).isEqualTo("pixelRace");
    assertThat(type.defaultSettings()).isEqualTo(new PixelRaceSettings(3, null));
    for (int laps : List.of(0, 11)) {
      assertThatThrownBy(() -> new PixelRaceSettings(laps, null))
          .hasMessage("Es müssen zwischen 1 und 10 Runden sein.");
    }
    assertThat(
            LongStream.range(0, 40)
                .mapToObj(seed ->
                    type.start(type.defaultSettings(), new RoundStart(TEAMS, START, seed)).track()))
        .contains(TrackId.values());
  }

  @Test
  void nobodyDrivesBeforeTheLightIsGreen() {
    PixelRace ready = started(TEAMS, 8);

    assertThat(ready.phase()).isInstanceOf(Ready.class);
    assertThat(type.wakeUpAt(ready)).isEmpty();
    assertThat(type.signalAt(ready)).contains(GREEN);
    assertThat(does(ready, ANNA, "steer 1 1")).isEqualTo(ready);
    assertThat(ready.racers()).allMatch(racer -> racer.car().progress() < 0);

    RoundStep<PixelRace> green = type.handle(ready, new TimeUp(GREEN));

    assertThat(contents(green)).containsExactly(new RaceStarted());
    assertThat(type.signalAt(green.state())).isEmpty();
    assertThat(ticks(green.state(), 20).racers()).allMatch(racer -> racer.car().speed() > 50);
  }

  @Test
  void steersLeftAndRightFromTheNamedTickOn() {
    PixelRace race = does(ticks(racing(), 20), ANNA, "steer 23 1");
    double before = racer(race, ANNA).car().heading();

    assertThat(racer(ticks(race, 3), ANNA).car().heading()).isEqualTo(before);
    assertThat(racer(ticks(race, 6), ANNA).car().heading()).isGreaterThan(before + 0.2);
    assertThat(racer(race, ANNA).margin()).isEqualTo(3);

    PixelRace late = does(ticks(racing(), 20), ANNA, "steer 17 -1");
    assertThat(racer(late, ANNA).margin()).isEqualTo(-3);
    assertThat(racer(ticks(late, 1), ANNA).car().heading()).isLessThan(before);
  }

  @Test
  void doesNotBelieveSteeringFarAhead() {
    PixelRace race = does(racing(), ANNA, "steer 100000 1");

    assertThat(racer(ticks(race, 21), ANNA).steer()).isEqualTo(1);
  }

  @Test
  void refusesWhatItDoesNotKnow() {
    for (String text : List.of("steer 1", "steer now 1", "brake", "use OEL")) {
      assertThatThrownBy(() ->
              type.checkInput(racing(), ANNA, RoundAction.SUGGEST, new RoundInput(text, null)))
          .hasMessage("Das geht beim Pixel-Rennen nicht.");
    }
    assertThat(type.allows(racing(), ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(type.allows(racing(), ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(racing(), new Nickname("Eva"), RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void isSlowBesideTheRoad() {
    PixelRace race = onRoad(racing(), ANNA, 100);
    Car car = Car.onRoad(race.road(), 100, 40);
    race =
        race.with(
            racer(race, ANNA).at(new Car(car.x(), car.y(), car.heading(), Car.TOP_SPEED, 0, 100)));

    assertThat(racer(ticks(race, 6), ANNA).car().speed()).isLessThan(40);
  }

  @Test
  void putsALostCarBackOnTheRoad() {
    PixelRace race = onRoad(racing(), ANNA, 100);
    Car lost = Car.onRoad(race.road(), 100, -70);

    PixelRace after = ticks(race.with(racer(race, ANNA).at(lost)), 1);

    assertThat(fromTheMiddle(after, ANNA)).isLessThan(1);
    assertThat(racer(after, ANNA).car().progress()).isCloseTo(100, within(3.0));
    assertThat(racer(after, ANNA).car().speed()).isZero();
  }

  @Test
  void carsThatTouchPushEachOtherApart() {
    PixelRace race = onRoad(onRoad(racing(), ANNA, 100), CARLA, 100.5);

    PixelRace after = ticks(race, 1);

    Car anna = racer(after, ANNA).car();
    Car carla = racer(after, CARLA).car();
    assertThat(Math.hypot(anna.x() - carla.x(), anna.y() - carla.y()))
        .isCloseTo(2 * Car.RADIUS, within(0.1));
    assertThat(anna.speed()).isGreaterThan(70);
  }

  @Test
  void aBoxGivesAnExtraAndIsMissingForAWhile() {
    PixelRace race = racing();
    double box = race.road().boxes().getFirst() * race.road().lap();
    race = ticks(onRoad(race, ANNA, box - 1.5), 1);

    assertThat(racer(race, ANNA).extra()).isNotNull();
    assertThat(RacePicture.of(race).boxesGone()).containsExactly(1);
    assertThat(RacePicture.of(ticks(race, RaceRules.BOX_GONE_TICKS)).boxesGone()).isEmpty();
  }

  @Test
  void whoHasAnExtraLeavesTheBox() {
    PixelRace race = racing();
    double box = race.road().boxes().getFirst() * race.road().lap();
    race = ticks(holding(onRoad(race, ANNA, box - 1.5), ANNA, Extra.OEL), 1);

    assertThat(racer(race, ANNA).extra()).isEqualTo(Extra.OEL);
    assertThat(RacePicture.of(race).boxesGone()).isEmpty();
  }

  @Test
  void theLastGetsATurboMoreOftenThanTheFirst() {
    Map<Nickname, Integer> turbos = new java.util.HashMap<>(Map.of(ANNA, 0, BEN, 0));
    for (int seed = 0; seed < 300; seed++) {
      PixelRace race = after(started(TEAMS, seed), new TimeUp(GREEN));
      double box = race.road().boxes().getFirst() * race.road().lap();
      race = onRoad(onRoad(race, CARLA, 60), DENNIS, 70);
      race = onRoad(race, ANNA, race.road().lap() + box - 1.5);
      race = onRoad(race, BEN, box - 1.5);
      // In two laps at the same place they would push each other.
      race = ticks(race.with(racer(race, BEN).at(besideBy(race, box - 1.5))), 1);
      for (Nickname player : List.of(ANNA, BEN)) {
        if (racer(race, player).extra() == Extra.TURBO) {
          turbos.merge(player, 1, Integer::sum);
        }
      }
    }
    assertThat(turbos.get(BEN)).isGreaterThan(2 * turbos.get(ANNA));
  }

  private static Car besideBy(PixelRace race, double progress) {
    return Car.onRoad(race.road(), progress, 15);
  }

  @Test
  void oilStaysAndTheCarCannotBeSteeredForAMoment() {
    PixelRace race = does(holding(onRoad(racing(), CARLA, 60), CARLA, Extra.OEL), CARLA, "use");
    assertThat(racer(race, CARLA).extra()).isNull();
    assertThat(race.traps()).hasSize(1);
    race = onRoad(race, ANNA, 55);

    RoundStep<PixelRace> step = tick(does(race, ANNA, "steer 0 1"));
    while (contents(step).size() == 1) {
      step = tick(step.state());
    }

    assertThat(contents(step)).contains(new CarHit("Anna", Extra.OEL, false));
    double heading = racer(ticks(step.state(), 4), ANNA).car().heading();
    assertThat(racer(ticks(step.state(), 8), ANNA).car().heading()).isEqualTo(heading);
    assertThat(step.state().traps()).hasSize(1);
    assertThat(racer(ticks(step.state(), 20), ANNA).car().heading()).isGreaterThan(heading);
  }

  @Test
  void aBananaSpinsEverybodyEvenTheOwnTeamAndIsGone() {
    PixelRace race = does(holding(onRoad(racing(), BEN, 60), BEN, Extra.BANANE), BEN, "use");
    race = ticks(onRoad(race, ANNA, 57), 6);

    assertThat(racer(race, ANNA).spin()).isPositive();
    assertThat(race.traps()).isEmpty();
    assertThat(racer(race, BEN).spin()).isZero();
    assertThat(racer(ticks(race, 6), ANNA).car().speed()).isZero();
    assertThat(racer(ticks(race, 40), ANNA).car().speed()).isGreaterThan(50);
  }

  @Test
  void aBubbleBurstsInsteadOfTheCarSpinning() {
    PixelRace race = does(holding(onRoad(racing(), CARLA, 60), CARLA, Extra.BANANE), CARLA, "use");
    race = does(holding(onRoad(race, ANNA, 57), ANNA, Extra.BLASE), ANNA, "use");
    assertThat(racer(race, ANNA).bubble()).isTrue();

    race = ticks(race, 6);

    assertThat(racer(race, ANNA).bubble()).isFalse();
    assertThat(racer(race, ANNA).spin()).isZero();
    assertThat(racer(race, ANNA).car().speed()).isGreaterThan(70);
  }

  @Test
  void aTurboMakesTheCarFasterForTwoSeconds() {
    PixelRace race = does(holding(onRoad(racing(), ANNA, 0), ANNA, Extra.TURBO), ANNA, "use");

    assertThat(racer(ticks(race, 15), ANNA).car().speed()).isGreaterThan(110);
    assertThat(racer(race, ANNA).turbo()).isEqualTo(40);
    assertThat(does(race, ANNA, "use")).isEqualTo(race);
  }

  @Test
  void afterTheFirstInTheFinishTwentySecondsAreLeft() {
    PixelRace race = racing();
    race = onRoad(onRoad(race, ANNA, race.finish() - 0.2), CARLA, 90);
    race = onRoad(race, BEN, 40);

    RoundStep<PixelRace> step = tick(race);

    assertThat(contents(step)).contains(new CarFinished("Anna", 1));
    assertThat(step.light()).isFalse();
    Instant end = type.timeLimit(step.state()).orElseThrow().end();
    assertThat(end).isEqualTo(step.state().now().plusSeconds(20));
    // The ticks go on evenly although the time limit began anew.
    assertThat(type.wakeUpAt(step.state())).contains(GREEN.plusMillis(100));

    PixelRace decided = after(step.state(), new TimeUp(end));

    assertThat(decided.phase()).isInstanceOf(Result.class);
    assertThat(decided.ranking().stream().map(Racer::player))
        .containsExactly(ANNA, CARLA, BEN, DENNIS);
    PixelRace over = after(decided, new TimeUp(end.plusSeconds(9)));
    // Red: places 1 and 3 are worth 4 and 2. Blue: places 2 and 4 are worth 3 and 1.
    assertThat(type.pointsOnceOver(over)).contains(Map.of(Team.RED, 3, Team.BLUE, 2));
  }

  @Test
  void endsAtOnceWhenEverybodyHasFinished() {
    PixelRace race = racing();
    int number = 0;
    for (Racer racer : race.racers()) {
      race = onRoad(race, racer.player(), race.finish() - 0.1 - 3 * number++);
    }
    while (race.phase() instanceof Racing) {
      race = tick(race).state();
    }
    assertThat(race.phase()).isInstanceOf(Result.class);
    assertThat(race.racers()).extracting(Racer::finished).containsExactly(1, 2, 3, 4);
  }

  @Test
  void aSmallTeamGetsTheAverageToo() {
    PixelRace race =
        after(
            started(Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA)), 8),
            new TimeUp(GREEN));
    race = onRoad(onRoad(onRoad(race, ANNA, 90), CARLA, 60), BEN, 30);

    assertThat(race.points()).isEqualTo(Map.of(Team.RED, 2, Team.BLUE, 2));
  }

  @Test
  void goesOnWithoutPlayersWhoLeft() {
    PixelRace race = after(racing(), new PlayerLeft(ANNA, GREEN));
    assertThat(race.racers()).hasSize(3);
    assertThat(race.phase()).isInstanceOf(Racing.class);
    assertThat(type.allows(race, ANNA, RoundAction.SUGGEST)).isFalse();

    for (Nickname player : List.of(BEN, CARLA, DENNIS)) {
      race = after(race, new PlayerLeft(player, GREEN));
    }
    assertThat(race.phase()).isInstanceOf(Over.class);
    assertThat(started(Map.of(), 8).phase()).isInstanceOf(Over.class);
  }

  @Test
  void showsEverybodyTheSameButTellsPlayersWhoTheyAre() {
    PixelRaceView view = type.viewFor(ticks(racing(), 5), new Viewer.Player(ANNA, Team.RED));

    assertThat(view.me()).isEqualTo("Anna");
    assertThat(view.phase()).isEqualTo("racing");
    assertThat(view.drivers()).hasSize(4);
    assertThat(view.picture().cars()).extracting(RacePicture.SeenCar::place).contains(1, 2, 3, 4);
    assertThat(view.points()).isEmpty();
    assertThat(type.viewFor(racing(), new Viewer.Spectator()).me()).isNull();
  }

  @Test
  void survivesBeingSaved() {
    PixelRace race = ticks(does(racing(), ANNA, "steer 9 1"), 5);
    race = does(holding(race, BEN, Extra.OEL), BEN, "use");

    assertThat(JSON.readValue(JSON.writeValueAsString(race), PixelRace.class)).isEqualTo(race);
  }

  @ParameterizedTest
  @EnumSource(TrackId.class)
  void botsOfEveryLevelFinishAndTheStrongerOnesSooner(TrackId track) {
    Map<BotLevel, Double> lapSeconds = new EnumMap<>(BotLevel.class);
    for (BotLevel level : List.of(BotLevel.EASY, BotLevel.MEDIUM, BotLevel.HARD)) {
      int ticks = 0;
      for (int seed = 0; seed < 8; seed++) {
        PixelRace race =
            type.start(
                new PixelRaceSettings(1, track),
                new RoundStart(Map.of(Team.RED, List.of(ANNA)), START, seed));
        race = drivenByBots(after(race, new TimeUp(GREEN)), Map.of(ANNA, level));
        assertThat(racer(race, ANNA).finished()).isEqualTo(1);
        ticks += race.tick();
      }
      lapSeconds.put(level, ticks / 8.0 / RaceRules.TICKS_PER_SECOND);
    }
    System.out.println("LAPS " + track + " " + lapSeconds);
    assertThat(lapSeconds.get(BotLevel.EASY)).isGreaterThan(lapSeconds.get(BotLevel.MEDIUM));
    assertThat(lapSeconds.get(BotLevel.MEDIUM)).isGreaterThan(lapSeconds.get(BotLevel.HARD));
  }

  @Test
  void twelveBotsRaceToTheEnd() {
    List<Nickname> bots =
        IntStream.range(0, 12).mapToObj(number -> new Nickname("Bot " + number)).toList();
    PixelRace race =
        started(Map.of(Team.RED, bots.subList(0, 6), Team.BLUE, bots.subList(6, 12)), 3);

    PixelRace end =
        drivenByBots(
            after(race, new TimeUp(GREEN)),
            bots.stream()
                .collect(java.util.stream.Collectors.toMap(bot -> bot, bot -> BotLevel.MEDIUM)));

    System.out.println(
        "TWELVE "
            + end.tick() / 20
            + " s, in the finish: "
            + end.racers().stream().filter(racer -> !racer.isRacing()).count());
    assertThat(end.phase()).isInstanceOf(Result.class);
    assertThat(end.racers().stream().filter(racer -> !racer.isRacing())).hasSizeGreaterThan(6);
  }
}
