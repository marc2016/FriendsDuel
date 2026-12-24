package de.friendsduel.round.alienalarm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.AliensMoved;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.PowerUsed;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.ShockWave;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.StationHit;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class AlienAlarmRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DENNIS = new Nickname("Dennis");
  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final Instant PLAYING = START.plusSeconds(5);

  private final AlienAlarmRoundType type = new AlienAlarmRoundType();

  // With this seed Anna and Ben defend first; Carla has the right side and Dennis the left one.
  private AlienAlarm started() {
    return type.start(
        type.defaultSettings(),
        new RoundStart(
            Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DENNIS)), START, 8));
  }

  private AlienAlarm playing() {
    return after(started(), new TimeUp(PLAYING));
  }

  private AlienAlarm after(AlienAlarm round, RoundEvent event) {
    return type.handle(round, event).state();
  }

  private RoundStep<AlienAlarm> does(AlienAlarm round, Nickname player, String command) {
    return type.handle(
        round,
        new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(command, null), round.now()));
  }

  private RoundStep<AlienAlarm> tick(AlienAlarm round) {
    return type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
  }

  private AlienAlarm ticks(AlienAlarm round, int times) {
    AlienAlarm now = round;
    for (int i = 0; i < times; i++) {
      now = tick(now).state();
    }
    return now;
  }

  private static AlienAlarm with(AlienAlarm round, Alien... aliens) {
    return round.with(
        round.hull(),
        round.defending(),
        round.attacking(),
        round.gates(),
        List.of(aliens),
        100,
        round.tick());
  }

  /** Straight to the left of Anna, whose laser starts 17 pixels above her feet. */
  private static Alien leftOfAnna(AlienKind kind, double away) {
    return Alien.of(1, kind, 0, 188 - away, 187 + kind.radius() * 0.8);
  }

  @Test
  void isOfferedWithNinetySecondsAndTenPoints() {
    assertThat(type.id()).isEqualTo("alienAlarm");
    assertThat(type.defaultSettings()).isEqualTo(new AlienAlarmSettings(90, 10));
    assertThatThrownBy(() -> new AlienAlarmSettings(29, 10))
        .hasMessage("Die Zeit je Hälfte muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new AlienAlarmSettings(90, 0))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void splitsTheEdgeEquallyWithoutGapsForEveryNumberOfAttackers() {
    for (int attackers = 1; attackers <= 11; attackers++) {
      List<Section> sections = Section.forAttackers(attackers);
      for (int edge = 0; edge < AlienAlarmRules.EDGE; edge++) {
        int place = edge;
        assertThat(sections.stream().filter(section -> section.contains(place))).hasSize(1);
      }
      int length = AlienAlarmRules.EDGE / attackers;
      assertThat(sections)
          .allSatisfy(
              section -> assertThat(section.to() - section.from()).isBetween(length, length + 1));
    }
  }

  @Test
  void anAttackerSendsOnlyFromTheOwnSideAndOnlyWhatTheEnergyPays() {
    AlienAlarm round = playing();

    AlienAlarm sent = does(round, CARLA, "send 1 GLIBBER 600").state();

    assertThat(sent.gates()).containsExactly(new Gate(600, AlienKind.GLIBBER, 0, 10));
    assertThat(sent.attacker(CARLA).orElseThrow().energy()).isEqualTo(5);
    assertThat(does(sent, CARLA, "send 1 GLIBBER 600").state()).isEqualTo(sent);
    assertThat(does(round, CARLA, "send 1 KRABBLER 1500").state()).isEqualTo(round);
    assertThat(does(round, ANNA, "send 1 KRABBLER 600").state()).isEqualTo(round);
    assertThat(does(round, CARLA, "send 2 KRABBLER 600").state()).isEqualTo(round);
  }

  @Test
  void refusesWhatItDoesNotKnow() {
    for (String text :
        List.of("send 1 TROPFEN 600", "send 1 COW 600", "aim 1 up on", "power 1 MAGIC", "jump")) {
      assertThatThrownBy(() ->
              type.checkInput(playing(), CARLA, RoundAction.SUGGEST, new RoundInput(text, null)))
          .hasMessage("Das geht beim Alien-Alarm nicht.");
    }
  }

  @Test
  void aGateGlowsForASecondAndThenTheAlienWalksToTheStation() {
    AlienAlarm round = ticks(does(playing(), CARLA, "send 1 KRABBLER 660").state(), 9);
    assertThat(round.aliens()).isEmpty();
    assertThat(type.viewFor(round, new Viewer.Spectator()).picture().gates()).hasSize(1);

    round = tick(round).state();
    assertThat(round.gates()).isEmpty();
    assertThat(round.aliens()).singleElement().extracting(Alien::pathX).isEqualTo(480.0);

    round = ticks(round, 10);
    assertThat(round.aliens().getFirst().pathX()).isCloseTo(446, within(0.5));
  }

  @Test
  void anAlienThatArrivesCostsTheStationEnergy() {
    AlienAlarm round = with(playing(), Alien.of(1, AlienKind.BROCKEN, 0, 329, 184));

    RoundStep<AlienAlarm> step = tick(round);

    assertThat(step.state().aliens()).isEmpty();
    assertThat(step.state().hull()).isEqualTo(180);
    assertThat(step.state().left()).isEqualTo(90);
    assertThat(step.effects().getFirst().content()).isInstanceOf(AliensMoved.class);
    assertThat(step.effects().getLast().content()).isEqualTo(new StationHit());
  }

  @Test
  void aLaserHitsOnlyTheFirstAlienInItsWayAndOnlyWithinReach() {
    AlienAlarm round = does(playing(), ANNA, "aim 1 180 on").state();

    AlienAlarm hit =
        tick(with(round, leftOfAnna(AlienKind.BROCKEN, 120), leftOfAnna(AlienKind.BROCKEN, 90)))
            .state();
    assertThat(hit.aliens()).extracting(Alien::health).containsExactly(24, 23);

    AlienAlarm tooFar = tick(with(round, leftOfAnna(AlienKind.BROCKEN, 175))).state();
    assertThat(tooFar.aliens()).extracting(Alien::health).containsExactly(24);

    AlienAlarm besides =
        tick(with(does(round, ANNA, "aim 1 150 on").state(), leftOfAnna(AlienKind.BROCKEN, 90)))
            .state();
    assertThat(besides.aliens()).extracting(Alien::health).containsExactly(24);
  }

  @Test
  void aGlibberSplitsIntoTwoDrops() {
    AlienAlarm round = does(playing(), ANNA, "aim 1 180 on").state();

    round = ticks(with(round, leftOfAnna(AlienKind.GLIBBER, 90)), 7);

    assertThat(round.aliens())
        .extracting(Alien::kind)
        .containsExactly(AlienKind.TROPFEN, AlienKind.TROPFEN);
    assertThat(round.aliens()).extracting(Alien::id).doesNotHaveDuplicates();
  }

  @Test
  void anOverheatedLaserRestsUntilItHasCooledDown() {
    AlienAlarm round = does(playing(), ANNA, "aim 1 180 on").state();

    round = ticks(round, 34);
    assertThat(round.defender(ANNA).orElseThrow().hot()).isTrue();
    assertThat(round.defender(ANNA).orElseThrow().shoots()).isFalse();

    round = ticks(round, 13);
    assertThat(round.defender(ANNA).orElseThrow().shoots()).isFalse();
    assertThat(tick(round).state().defender(ANNA).orElseThrow().shoots()).isTrue();
  }

  @Test
  void theHalfEndsAtOnceWhenTheStationIsEmpty() {
    AlienAlarm round = playing();
    round =
        round.with(
            20,
            round.defending(),
            round.attacking(),
            List.of(),
            List.of(Alien.of(1, AlienKind.BROCKEN, 0, 329, 184)),
            2,
            0);

    AlienAlarm over = tick(round).state();

    assertThat(over.phase()).isInstanceOf(AlienAlarmPhase.Result.class);
    assertThat(over.results())
        .containsExactly(new StationResult(Team.RED, 0, Map.of(Team.RED, 0, Team.BLUE, 10)));
  }

  @Test
  void aShockWaveClearsTheFieldWheneverAQuarterOfTheEnergyIsLost() {
    AlienAlarm round = with(playing(), Alien.of(1, AlienKind.BROCKEN, 0, 329, 184));
    round =
        round.with(
            160,
            round.defending(),
            round.attacking(),
            List.of(),
            List.of(round.aliens().getFirst(), Alien.of(2, AlienKind.KRABBLER, 0, 480, 184)),
            3,
            0);

    RoundStep<AlienAlarm> step = tick(round);

    assertThat(step.state().hull()).isEqualTo(140);
    assertThat(step.state().aliens()).isEmpty();
    assertThat(step.effects().getLast().content()).isEqualTo(new ShockWave(Team.RED));
    assertThat(tick(step.state()).effects()).hasSize(1);
  }

  @Test
  void bothTeamsDefendOnceAndThePointsFollowWhatIsLeft() {
    AlienAlarm round = playing();
    round =
        round.with(
            120, round.defending(), round.attacking(), List.of(), List.of(), 1, round.tick());

    Instant end = PLAYING.plusSeconds(90);
    round = after(round, new TimeUp(end));
    assertThat(round.results().getFirst().points()).isEqualTo(Map.of(Team.RED, 6, Team.BLUE, 4));

    round = after(round, new TimeUp(end.plusSeconds(7)));
    assertThat(round.half()).isEqualTo(2);
    assertThat(round.defending()).extracting(Defender::player).containsExactly(CARLA, DENNIS);
    assertThat(type.pointsOnceOver(round)).isEmpty();

    round = after(round, new TimeUp(end.plusSeconds(12)));
    round = after(round, new TimeUp(end.plusSeconds(102)));
    round = after(round, new TimeUp(end.plusSeconds(109)));
    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 6, Team.BLUE, 14));
  }

  @Test
  void allAttackersTogetherGetEnergyForTheNumberOfDefenders() {
    AlienAlarm two =
        after(
            type.start(
                type.defaultSettings(),
                new RoundStart(
                    Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BEN, CARLA)), START, 8)),
            new TimeUp(PLAYING));

    AlienAlarm later = ticks(two, 50);

    assertThat(later.attacking())
        .allSatisfy(each -> assertThat(each.energy()).isCloseTo(15 + 5 * 5.0 / 2, within(0.001)));
    assertThat(later.mostHull()).isEqualTo(100);
  }

  private static AlienAlarm rich(AlienAlarm round) {
    AlienAlarm richer = round;
    for (Attacker attacker : round.attacking()) {
      richer = richer.withAttacker(attacker.afterATick(100));
    }
    return richer;
  }

  @Test
  void aGhostIsHiddenUntilItIsNearOrHit() {
    Alien far = Alien.of(1, AlienKind.GEIST, 0, 440, 184);
    Alien near = Alien.of(2, AlienKind.GEIST, 0, 360, 184);

    assertThat(far.hidden()).isTrue();
    assertThat(near.hidden()).isFalse();
    assertThat(far.hit().hidden()).isFalse();
    assertThat(Alien.of(3, AlienKind.KRABBLER, 0, 440, 184).hidden()).isFalse();
  }

  @Test
  void aQueenLaysCrawlersOnHerWay() {
    AlienAlarm round = with(playing(), Alien.of(1, AlienKind.KOENIGIN, 0, 480, 184));

    assertThat(ticks(round, 24).aliens()).hasSize(1);
    AlienAlarm later = ticks(round, 50);

    assertThat(later.aliens())
        .extracting(Alien::kind)
        .containsExactly(AlienKind.KOENIGIN, AlienKind.KRABBLER, AlienKind.KRABBLER);
    assertThat(later.aliens()).extracting(Alien::id).doesNotHaveDuplicates();
  }

  @Test
  void aTurboMakesOnlyTheOwnAliensTwiceAsFastForThreeSeconds() {
    AlienAlarm round =
        rich(
            with(
                playing(),
                Alien.of(1, AlienKind.BROCKEN, 0, 480, 184),
                Alien.of(2, AlienKind.BROCKEN, 1, 0, 184)));

    RoundStep<AlienAlarm> used = does(round, CARLA, "power 1 TURBO");

    assertThat(used.effects().getFirst().content()).isEqualTo(new PowerUsed(AlienPower.TURBO));
    assertThat(used.state().attacker(CARLA).orElseThrow().energy()).isEqualTo(30);
    assertThat(does(used.state(), CARLA, "power 1 TURBO").state()).isEqualTo(used.state());
    AlienAlarm later = ticks(used.state(), 40);
    assertThat(later.aliens().getFirst().pathX()).isCloseTo(480 - 14 * 7, within(0.5));
    assertThat(later.aliens().getLast().pathX()).isCloseTo(14 * 4, within(0.5));
  }

  @Test
  void aJamSwitchesOffTheNearestLaserAndThenLeavesItAloneForAWhile() {
    AlienAlarm round = rich(does(playing(), BEN, "aim 1 0 on").state());

    AlienAlarm jammed = does(round, CARLA, "power 1 STOERUNG").state();

    assertThat(jammed.defender(BEN).orElseThrow().shoots()).isFalse();
    assertThat(jammed.defender(ANNA).orElseThrow().jammed()).isFalse();
    assertThat(ticks(jammed, 29).defender(BEN).orElseThrow().shoots()).isFalse();
    assertThat(ticks(jammed, 30).defender(BEN).orElseThrow().shoots()).isTrue();

    AlienAlarm both = does(rich(jammed), CARLA, "power 1 STOERUNG").state();
    assertThat(both.defender(ANNA).orElseThrow().jammed()).isTrue();
    AlienAlarm nobodyLeft = rich(both);
    assertThat(does(nobodyLeft, CARLA, "power 1 STOERUNG").state()).isEqualTo(nobodyLeft);
    assertThat(ticks(both, 80).nextToJam(CARLA)).isPresent();
  }

  @Test
  void aPowerNeedsAnAttackerWithEnoughEnergyInThisHalf() {
    AlienAlarm round = playing();

    for (Nickname player : List.of(ANNA, CARLA)) {
      RoundStep<AlienAlarm> step = does(round, player, "power 1 STOERUNG");
      assertThat(step.state()).isEqualTo(round);
      assertThat(step.effects()).isEmpty();
    }
    assertThat(does(round, CARLA, "power 2 TURBO").state()).isEqualTo(round);
  }

  @Test
  void whoIsRemovedLeavesTheirSideToTheOthers() {
    AlienAlarm round = after(playing(), new PlayerLeft(DENNIS, PLAYING));

    assertThat(round.sectionOf(CARLA)).isEqualTo(Section.forAttackers(1).getFirst());
    assertThat(type.allows(round, DENNIS, RoundAction.SUGGEST)).isFalse();

    AlienAlarm over = after(round, new PlayerLeft(CARLA, PLAYING));
    assertThat(over.phase()).isInstanceOf(AlienAlarmPhase.Result.class);
    AlienAlarm end = after(over, new TimeUp(PLAYING.plusSeconds(7)));
    assertThat(type.pointsOnceOver(end)).contains(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void aSavedRoundIsReadBackTheSame() {
    AlienAlarm round = does(playing(), ANNA, "aim 1 180 on").state();
    round = ticks(does(round, CARLA, "send 1 FLITZER 600").state(), 15);
    round = does(round, DENNIS, "send 1 KRABBLER 1500").state();

    assertThat(JSON.readValue(JSON.writeValueAsString(round), AlienAlarm.class)).isEqualTo(round);
  }

  private static final BotLevel LEVEL = BotLevel.MEDIUM;

  /** Plays the first half with bots only and says what is left of the station. */
  private int leftAfterAHalf(int defenders, int attackers, BotLevel level, long seed) {
    List<Nickname> red =
        IntStream.range(0, defenders).mapToObj(n -> new Nickname("Rot" + n)).toList();
    List<Nickname> blue =
        IntStream.range(0, attackers).mapToObj(n -> new Nickname("Blau" + n)).toList();
    AlienAlarm round =
        after(
            type.start(
                type.defaultSettings(),
                new RoundStart(Map.of(Team.RED, red, Team.BLUE, blue), START, seed * 2)),
            new TimeUp(PLAYING));
    while (round.phase() instanceof AlienAlarmPhase.Playing) {
      for (Nickname bot : Stream.concat(red.stream(), blue.stream()).toList()) {
        for (int moves = 0; moves < 20; moves++) {
          Optional<BotMove> move = type.botMove(round, bot, level);
          if (move.isEmpty() || move.get().at().isAfter(round.now())) {
            break;
          }
          assertThat(moves).as("moves of a bot in one tick").isLessThan(10);
          round = does(round, bot, move.get().input().text()).state();
        }
      }
      Optional<Instant> next = type.wakeUpAt(round);
      round =
          next.isPresent()
              ? after(round, new WakeUp(next.get()))
              : after(round, new TimeUp(PLAYING.plusSeconds(90)));
    }
    return round.results().getFirst().left();
  }

  @Test
  void botsPlayAnOpenHalfForTeamsOfAnySize() {
    for (int[] teams : new int[][] {{1, 1}, {1, 3}, {3, 1}, {2, 2}, {3, 3}, {4, 4}, {6, 6}}) {
      double left =
          LongStream.range(0, 6)
              .mapToInt(seed -> leftAfterAHalf(teams[0], teams[1], LEVEL, seed))
              .average()
              .orElseThrow();
      assertThat(left).as("%d gegen %d", teams[0], teams[1]).isBetween(15.0, 90.0);
    }
  }

  @Test
  void aStrongerBotDefendsBetter() {
    double weak =
        LongStream.range(0, 6)
            .mapToInt(seed -> leftAfterAHalf(2, 2, BotLevel.EASY, seed))
            .average()
            .orElseThrow();
    double strong =
        LongStream.range(0, 6)
            .mapToInt(seed -> leftAfterAHalf(2, 2, BotLevel.HARD, seed))
            .average()
            .orElseThrow();
    assertThat(strong).isGreaterThan(weak);
  }

  @Test
  void aTickOfAFullFieldTakesFewMilliseconds() {
    AlienAlarm round = does(playing(), ANNA, "aim 1 180 on").state();
    Alien[] crowd =
        IntStream.range(0, AlienAlarmRules.MOST_ALIENS)
            .mapToObj(n -> Alien.of(n, AlienKind.BROCKEN, 0, n * 8, 0))
            .toArray(Alien[]::new);
    round = with(round, crowd);
    long started = System.nanoTime();
    for (int times = 0; times < 200; times++) {
      assertThat(JSON.writeValueAsString(tick(round).effects().getFirst().content())).isNotEmpty();
    }
    assertThat((System.nanoTime() - started) / 200 / 1_000_000.0).isLessThan(20);
  }
}
