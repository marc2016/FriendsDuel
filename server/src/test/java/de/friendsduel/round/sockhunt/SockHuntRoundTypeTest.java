package de.friendsduel.round.sockhunt;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.sockhunt.SockHuntEffect.AimsMoved;
import de.friendsduel.round.sockhunt.SockHuntEffect.CatWoken;
import de.friendsduel.round.sockhunt.SockHuntEffect.GoldCaught;
import de.friendsduel.round.sockhunt.SockHuntEffect.PairCaught;
import de.friendsduel.round.sockhunt.SockHuntEffect.PegThrown;
import de.friendsduel.round.sockhunt.SockHuntEffect.SeenAim;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class SockHuntRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final Instant HUNT = START.plusSeconds(5);

  private final SockHuntRoundType type = new SockHuntRoundType();

  private SockHunt started() {
    return type.start(
        type.defaultSettings(),
        new RoundStart(Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA)), START, 8));
  }

  /** The hunt with these socks only. */
  private SockHunt playing(Sock... socks) {
    SockHunt round = type.handle(started(), new TimeUp(HUNT)).state();
    return new SockHunt(
        round.settings(), List.of(socks), List.of(), round.hunters(), 0, 0, round.phase());
  }

  /** Flies from left to right in 5 seconds without going up and down. */
  private static Sock sock(int id, SockColour colour, SockDistance distance, int start, int y) {
    return new Sock(id, colour, false, distance, start, 5000, false, y, 0, 1);
  }

  private RoundStep<SockHunt> does(
      SockHunt round, Nickname player, String command, int said, int arrives) {
    return type.handle(
        round,
        new PlayerActed(
            player,
            RoundAction.SUGGEST,
            new RoundInput(command, null, said),
            HUNT.plusMillis(arrives)));
  }

  private RoundStep<SockHunt> throwsAt(SockHunt round, Nickname player, Sock sock, int time) {
    Sock.Place place = sock.at(time);
    return does(
        round,
        player,
        "throw " + Math.round(place.x()) + " " + Math.round(place.y()),
        time,
        time + 40);
  }

  private static List<Object> contents(RoundStep<SockHunt> step) {
    return step.effects().stream().map(RoundEffect::content).map(Object.class::cast).toList();
  }

  private static int pointsOf(SockHunt round, Nickname player) {
    return round.hunter(player).orElseThrow().points();
  }

  @Test
  void isOfferedWithNinetySecondsAndTenPoints() {
    assertThat(type.id()).isEqualTo("sockHunt");
    assertThat(type.defaultSettings()).isEqualTo(new SockHuntSettings(90, 10));
    assertThatThrownBy(() -> new SockHuntSettings(29, 10))
        .hasMessage("Die Zeit muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new SockHuntSettings(90, 0))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void theSameSeedGivesTheSameFlightsAndEverySockHasAPartner() {
    List<Sock> socks = Flights.of(5, 90, 6);

    assertThat(Flights.of(5, 90, 6)).isEqualTo(socks);
    assertThat(Flights.of(6, 90, 6)).isNotEqualTo(socks);
    for (Sock sock : socks) {
      assertThat(socks.indexOf(sock)).isEqualTo(sock.id());
      assertThat(sock.start()).isBetween(0, 86_500);
      if (!sock.isGolden()) {
        assertThat(socks.stream().filter(sock::looksLike).count() % 2).isZero();
      }
    }
    assertThat(socks.stream().filter(Sock::isGolden).count()).isBetween(3L, 5L);
    assertThat(Flights.of(5, 90, 12)).hasSizeGreaterThan(Flights.of(5, 90, 2).size());
  }

  @Test
  void aFlightCrossesTheYardAndSwings() {
    Sock sock = new Sock(0, SockColour.RED, false, SockDistance.NEAR, 1000, 4000, true, 200, 10, 1);

    assertThat(sock.at(1000).x()).isEqualTo(520);
    assertThat(sock.at(3000).x()).isEqualTo(240);
    assertThat(sock.at(5000).x()).isEqualTo(-40);
    assertThat(sock.at(2000).y()).isEqualTo(210, within(0.001));
    assertThat(sock.fliesAt(999)).isFalse();
    assertThat(sock.fliesAt(5001)).isFalse();
  }

  @Test
  void aHitBringsTheSockItsPointsAndCountsOnlyOnce() {
    Sock far = sock(0, SockColour.RED, SockDistance.FAR, 0, 60);
    SockHunt round = playing(far);

    RoundStep<SockHunt> hit = throwsAt(round, ANNA, far, 2500);

    assertThat(hit.light()).isTrue();
    assertThat(contents(hit))
        .containsExactly(new PegThrown("Anna", Team.RED, 240, 60, 2500, 0, 3, false));
    assertThat(pointsOf(hit.state(), ANNA)).isEqualTo(3);

    RoundStep<SockHunt> late = throwsAt(hit.state(), CARLA, far, 2520);
    assertThat(pointsOf(late.state(), CARLA)).isZero();
    assertThat(late.state().caught()).containsExactly(new SockCatch(0, Team.RED));
  }

  @Test
  void theNearestSockCoversTheOthers() {
    SockHunt round =
        playing(
            sock(0, SockColour.RED, SockDistance.MIDDLE, 0, 200),
            sock(1, SockColour.BLUE, SockDistance.NEAR, 0, 200));

    SockHunt after = does(round, ANNA, "throw 240 200", 2500, 2500).state();

    assertThat(after.caught()).containsExactly(new SockCatch(1, Team.RED));
  }

  @Test
  void aMissCostsOnlyThePeg() {
    SockHunt round = playing(sock(0, SockColour.RED, SockDistance.NEAR, 0, 200));

    RoundStep<SockHunt> miss = does(round, ANNA, "throw 240 100", 2500, 2500);

    assertThat(contents(miss))
        .containsExactly(new PegThrown("Anna", Team.RED, 240, 100, 2500, null, 0, false));
    assertThat(miss.state().hunter(ANNA).orElseThrow().pegs()).isEqualTo(4);
  }

  @Test
  void twoEqualSocksInOneTeamAreAPair() {
    Sock first = sock(0, SockColour.BLUE, SockDistance.NEAR, 0, 200);
    Sock partner = sock(1, SockColour.BLUE, SockDistance.MIDDLE, 0, 120);
    SockHunt round = playing(first, partner);

    SockHunt one = throwsAt(round, ANNA, first, 2000).state();
    RoundStep<SockHunt> two = throwsAt(one, BEN, partner, 2100);

    assertThat(contents(two)).contains(new PairCaught("Ben", Team.RED));
    assertThat(pointsOf(two.state(), BEN)).isEqualTo(2 + 3);
    assertThat(two.state().hunter(BEN).orElseThrow().pairs()).isEqualTo(1);
    // For the other team the partner is just a sock.
    assertThat(pointsOf(throwsAt(one, CARLA, partner, 2100).state(), CARLA)).isEqualTo(2);
  }

  @Test
  void socksWithAnotherPatternAreNoPair() {
    Sock striped = sock(0, SockColour.BLUE, SockDistance.NEAR, 0, 200);
    Sock dotted = new Sock(1, SockColour.BLUE, true, SockDistance.NEAR, 0, 5000, false, 100, 0, 1);

    SockHunt round = throwsAt(playing(striped, dotted), ANNA, striped, 2000).state();

    assertThat(pointsOf(throwsAt(round, ANNA, dotted, 2100).state(), ANNA)).isEqualTo(2);
  }

  @Test
  void aGoldenSockBringsFivePoints() {
    Sock gold = sock(0, SockColour.GOLD, SockDistance.MIDDLE, 0, 120);

    RoundStep<SockHunt> hit = throwsAt(playing(gold), CARLA, gold, 2000);

    assertThat(contents(hit)).contains(new GoldCaught("Carla", Team.BLUE));
    assertThat(pointsOf(hit.state(), CARLA)).isEqualTo(5);
  }

  @Test
  void theCatCostsPointsUntilItSleepsAgain() {
    RoundStep<SockHunt> woken = does(playing(), ANNA, "throw 420 303", 1000, 1000);

    assertThat(contents(woken)).contains(new CatWoken("Anna", Team.RED));
    assertThat(pointsOf(woken.state(), ANNA)).isEqualTo(-3);

    SockHunt awake = does(woken.state(), BEN, "throw 420 303", 2000, 2000).state();
    assertThat(pointsOf(awake, BEN)).isZero();
    SockHunt asleep = does(awake, BEN, "throw 420 303", 4000, 4000).state();
    assertThat(pointsOf(asleep, BEN)).isEqualTo(-3);
  }

  @Test
  void afterFivePegsReloadingTakesASecond() {
    SockHunt round = playing(sock(0, SockColour.RED, SockDistance.NEAR, 0, 200));
    for (int peg = 0; peg < 5; peg++) {
      round = does(round, ANNA, "throw 10 10", 1000 + peg, 1000 + peg).state();
    }

    assertThat(does(round, ANNA, "throw 240 200", 1900, 1900).state()).isEqualTo(round);
    assertThat(does(round, ANNA, "throw 240 200", 2500, 2500).state().caught()).hasSize(1);
  }

  @Test
  void reloadsEarlyWhenAskedButNotWithAllPegs() {
    SockHunt round = does(playing(), ANNA, "throw 10 10", 1000, 1000).state();

    Hunter reloading = does(round, ANNA, "reload", 1200, 1200).state().hunter(ANNA).orElseThrow();
    assertThat(reloading.pegs()).isEqualTo(5);
    assertThat(reloading.canThrow(2199)).isFalse();
    assertThat(reloading.canThrow(2200)).isTrue();
    assertThat(does(round, BEN, "reload", 1200, 1200).state()).isEqualTo(round);
  }

  @Test
  void aThrowCountsWhenItWasMadeButOnlyWithinASecond() {
    Sock sock = sock(0, SockColour.RED, SockDistance.MIDDLE, 0, 120);
    SockHunt round = playing(sock);

    assertThat(does(round, ANNA, "throw 240 120", 2500, 3400).state().caught()).hasSize(1);
    assertThat(does(round, ANNA, "throw 240 120", 2500, 4000).state().caught()).isEmpty();
    // Nobody throws in the future.
    assertThat(does(round, ANNA, "throw 240 120", 2500, 1500).state().caught()).isEmpty();
  }

  @Test
  void tellsTenTimesASecondWhereEveryoneAims() {
    SockHunt round = does(playing(), BEN, "aim 33 44", 0, 50).state();

    assertThat(type.wakeUpAt(round)).contains(HUNT.plusMillis(100));
    RoundStep<SockHunt> tick = type.handle(round, new WakeUp(HUNT.plusMillis(100)));

    assertThat(tick.light()).isTrue();
    assertThat(contents(tick))
        .containsExactly(
            new AimsMoved(
                List.of(
                    new SeenAim("Anna", 240, 180),
                    new SeenAim("Ben", 33, 44),
                    new SeenAim("Carla", 240, 180))));
    assertThat(type.wakeUpAt(tick.state())).contains(HUNT.plusMillis(200));
  }

  @Test
  void refusesWhatItDoesNotKnow() {
    SockHunt round = playing();
    for (String text : List.of("throw 1", "throw a b", "jump", "aim 1 2 3")) {
      assertThatThrownBy(() ->
              type.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput(text, null, 5)))
          .hasMessage("Das geht bei der Sockenjagd nicht.");
    }
    assertThatThrownBy(() ->
            type.checkInput(
                round, ANNA, RoundAction.SUGGEST, new RoundInput("throw 1 2", null, null)))
        .hasMessage("Das geht bei der Sockenjagd nicht.");
    type.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput("aim 1 2", null, null));
    assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(round, new Nickname("Zoe"), RoundAction.SUGGEST)).isFalse();
  }

  private SockHunt withPoints(int anna, int ben, int carla) {
    return playing()
        .changing(ANNA, hunter -> hunter.rewarded(anna, 0, 0))
        .changing(BEN, hunter -> hunter.rewarded(ben, 0, 0))
        .changing(CARLA, hunter -> hunter.rewarded(carla, 0, 0));
  }

  @Test
  void sharesThePointsByTheAverageOfEachTeam() {
    assertThat(withPoints(10, 20, 15).roundPoints()).isEqualTo(Map.of(Team.RED, 5, Team.BLUE, 5));
    assertThat(withPoints(10, 10, 30).roundPoints()).isEqualTo(Map.of(Team.RED, 3, Team.BLUE, 7));
    assertThat(withPoints(0, 0, 0).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    // The cat never makes a team lose points of the evening.
    assertThat(withPoints(-3, 0, 1).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  @Test
  void showsTheResultAndEnds() {
    SockHunt round = withPoints(10, 10, 30);
    Instant end = HUNT.plusSeconds(90);

    SockHunt result = type.handle(round, new TimeUp(end)).state();
    assertThat(type.viewFor(result, new Viewer.Spectator()).phase()).isEqualTo("result");
    assertThat(type.viewFor(result, new Viewer.Spectator()).roundPoints())
        .isEqualTo(Map.of(Team.RED, 3, Team.BLUE, 7));
    assertThat(type.pointsOnceOver(result)).isEmpty();
    assertThat(type.wakeUpAt(result)).isEmpty();
    // A throw that was still on its way changes nothing.
    assertThat(does(result, ANNA, "throw 420 303", 89_990, 90_050).state()).isEqualTo(result);

    SockHunt over = type.handle(result, new TimeUp(end.plusSeconds(10))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of(Team.RED, 3, Team.BLUE, 7));
  }

  @Test
  void tellsEachPlayerTheOwnPegsAndEveryDeviceWhenTheHuntBegins() {
    assertThat(type.signalAt(started())).contains(HUNT);
    SockHunt round = does(playing(), ANNA, "throw 1 1", 100, 100).state();
    assertThat(type.signalAt(round)).contains(HUNT);

    SockHuntView mine = type.viewFor(round, new Viewer.Player(ANNA, Team.RED));
    assertThat(mine.me()).isEqualTo("Anna");
    assertThat(mine.pegs()).isEqualTo(4);
    assertThat(mine.roundPoints()).isNull();
    assertThat(type.viewFor(round, new Viewer.Spectator()).me()).isNull();
  }

  @Test
  void aRemovedPlayerNoLongerCounts() {
    SockHunt round =
        type.handle(withPoints(10, 0, 10), new PlayerLeft(BEN, HUNT.plusSeconds(3))).state();

    assertThat(type.allows(round, BEN, RoundAction.SUGGEST)).isFalse();
    assertThat(round.roundPoints()).isEqualTo(Map.of(Team.RED, 5, Team.BLUE, 5));
  }

  @Test
  void aSavedRoundIsReadBackTheSame() {
    Sock sock = sock(0, SockColour.RED, SockDistance.MIDDLE, 0, 120);
    SockHunt round = throwsAt(playing(sock), ANNA, sock, 2500).state();

    assertThat(JSON.readValue(JSON.writeValueAsString(round), SockHunt.class)).isEqualTo(round);
    assertThat(JSON.readValue(JSON.writeValueAsString(started()), SockHunt.class))
        .isEqualTo(started());
  }

  /** Plays a hunt with bots only. */
  private SockHunt afterAHuntOfBots(int red, BotLevel redLevel, int blue, long seed) {
    List<Nickname> reds = IntStream.range(0, red).mapToObj(n -> new Nickname("Rot" + n)).toList();
    List<Nickname> blues =
        IntStream.range(0, blue).mapToObj(n -> new Nickname("Blau" + n)).toList();
    SockHunt round =
        type.start(
            type.defaultSettings(),
            new RoundStart(Map.of(Team.RED, reds, Team.BLUE, blues), START, seed));
    round = type.handle(round, new TimeUp(HUNT)).state();
    while (true) {
      SockHunt now = round;
      var next =
          Stream.concat(
                  reds.stream().flatMap(bot -> moveOf(now, bot, redLevel)),
                  blues.stream().flatMap(bot -> moveOf(now, bot, BotLevel.MEDIUM)))
              .min(java.util.Comparator.comparing(planned -> planned.move().at()));
      if (next.isEmpty()) {
        return round;
      }
      BotMove move = next.get().move();
      SockHunt after =
          type.handle(
                  round, new PlayerActed(next.get().bot(), move.action(), move.input(), move.at()))
              .state();
      assertThat(after).as("a move of a bot has an effect").isNotEqualTo(round);
      round = after;
    }
  }

  private record Planned(Nickname bot, BotMove move) {}

  private Stream<Planned> moveOf(SockHunt round, Nickname bot, BotLevel level) {
    return type.botMove(round, bot, level).map(move -> new Planned(bot, move)).stream();
  }

  @Test
  void botsCatchSocksButNotAll() {
    for (int[] teams : new int[][] {{1, 1}, {1, 3}, {4, 4}}) {
      SockHunt round = afterAHuntOfBots(teams[0], BotLevel.MEDIUM, teams[1], 3);
      assertThat(round.caught().size() / (double) round.socks().size()).isBetween(0.2, 0.9);
      assertThat(round.hunters()).allSatisfy(hunter -> assertThat(hunter.socks()).isPositive());
    }
  }

  @Test
  void aStrongerBotCatchesMore() {
    assertThat(redPointsOf(BotLevel.HARD)).isGreaterThan(redPointsOf(BotLevel.EASY));
  }

  private int redPointsOf(BotLevel level) {
    return LongStream.range(0, 5)
        .mapToInt(seed -> afterAHuntOfBots(2, level, 2, seed).sumOf(Team.RED))
        .sum();
  }
}
