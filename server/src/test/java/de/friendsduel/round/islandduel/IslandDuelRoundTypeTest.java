package de.friendsduel.round.islandduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandLongRoadWon;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandWon;
import de.friendsduel.round.islandduel.IslandDuelPhase.Building;
import de.friendsduel.round.islandduel.IslandDuelPhase.Harvest;
import de.friendsduel.round.islandduel.IslandDuelPhase.Over;
import de.friendsduel.round.islandduel.IslandDuelPhase.Result;
import de.friendsduel.round.islandduel.IslandDuelPhase.Rolling;
import de.friendsduel.round.islandduel.IslandDuelPhase.Settling;
import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import tools.jackson.databind.json.JsonMapper;

class IslandDuelRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Instant START = Instant.parse("2026-12-27T19:00:00Z");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA));

  private final IslandDuelRoundType type = new IslandDuelRoundType();
  private Instant now = START;

  private IslandDuel started(IslandDuelSettings settings, Map<Team, List<Nickname>> teams) {
    return type.start(settings, new RoundStart(teams, START, 7));
  }

  private IslandDuel started() {
    return started(type.defaultSettings(), TEAMS);
  }

  private RoundStep<IslandDuel> act(
      IslandDuel duel, Nickname player, RoundAction action, String text) {
    now = now.plusSeconds(1);
    RoundInput input = new RoundInput(text, null);
    assertThat(type.allows(duel, player, action)).as("%s may %s", player, action).isTrue();
    type.checkInput(duel, player, action, input);
    return type.handle(duel, new PlayerActed(player, action, input, now));
  }

  private IslandDuel does(IslandDuel duel, Nickname player, String text) {
    return act(duel, player, RoundAction.ANSWER, text).state();
  }

  private IslandDuel timeUp(IslandDuel duel) {
    now = type.timeLimit(duel).orElseThrow().end();
    return type.handle(duel, new TimeUp(now)).state();
  }

  /**
   * The first round while both teams build: red has villages at 42 and 104, blue at 46 and 105.
   * Anna builds for red, Carla for blue.
   */
  private IslandDuel building(IslandStock red, IslandStock blue) {
    IslandDuel duel = started();
    Island island =
        Island.of(duel.island().fields())
            .withVillage(42, Team.RED)
            .withVillage(104, Team.RED)
            .withVillage(46, Team.BLUE)
            .withVillage(108, Team.BLUE);
    duel = duel.with(island).inRound(1);
    duel = timeUp(duel.in(new Rolling(type.timeLimit(duel).orElseThrow(), duel.roller())));
    return timeUp(duel.withStock(Team.RED, red).withStock(Team.BLUE, blue));
  }

  private static IslandStock stock(int wood, int clay, int grain, int stone) {
    return new IslandStock(wood, clay, grain, stone);
  }

  private static final IslandStock RICH = new IslandStock(9, 9, 9, 9);

  @Test
  void theIslandIsDealtEvenlyAndEqualNumbersNeverTouch() {
    for (long seed = 0; seed < 50; seed += 1) {
      List<IslandField> fields = IslandField.dealt(new Random(seed));

      assertThat(fields).hasSize(17);
      for (IslandResource resource : IslandResource.values()) {
        assertThat(fields.stream().filter(field -> field.resource() == resource).count())
            .isBetween(4L, 5L);
      }
      for (int field = 0; field < fields.size(); field += 1) {
        for (int other = field + 1; other < fields.size(); other += 1) {
          if (IslandMap.touch(field, other)) {
            assertThat(fields.get(field).number()).isNotEqualTo(fields.get(other).number());
          }
        }
      }
    }
  }

  @Test
  void everyIslandHasItsNumbersElsewhere() {
    assertThat(
            LongStream.range(0, 50)
                .mapToObj(seed ->
                    IslandField.dealt(new Random(seed)).stream().map(IslandField::number).toList())
                .distinct())
        .hasSize(50);
  }

  @Test
  void theTeamThatStaysFoundsBothItsVillages() {
    IslandDuel duel = timeUp(timeUp(started()));
    Team first = duel.firstTeam();
    for (Nickname player : TEAMS.get(first)) {
      duel = type.handle(duel, new PlayerLeft(player, now)).state();
    }

    while (duel.phase() instanceof Settling) {
      duel = timeUp(duel);
    }

    assertThat(duel.island().housesOf(IslandDuel.opponentOf(first))).hasSize(2);
  }

  @Test
  void theOrderOfTheBuildersSurvivesThatOneLeaves() {
    Nickname dora = new Nickname("Dora");
    IslandDuel duel =
        started(
            type.defaultSettings(),
            Map.of(Team.RED, List.of(ANNA, BEN, dora), Team.BLUE, List.of(CARLA)));

    duel = type.handle(duel.withNextBuilder(Team.RED), new PlayerLeft(ANNA, now)).state();
    assertThat(duel.builderOf(Team.RED)).as("still builds").contains(BEN);
    assertThat(duel.withNextBuilder(Team.RED).builderOf(Team.RED)).contains(dora);

    duel = type.handle(duel, new PlayerLeft(BEN, now)).state();
    assertThat(duel.builderOf(Team.RED)).contains(dora);
  }

  @Test
  void theWinnerIsAnnouncedEvenIfNobodyCanBuildInTheLastRound() {
    IslandDuel duel = building(RICH, RICH).inRound(12);
    duel = duel.withStock(Team.RED, IslandStock.EMPTY).withStock(Team.BLUE, IslandStock.EMPTY);
    now = now.plusSeconds(1);
    duel = duel.in(new Harvest(type.timeLimit(duel).orElseThrow(), new IslandDice(1, 2), Map.of()));

    RoundStep<IslandDuel> step = type.handle(duel, new TimeUp(now));

    assertThat(step.state().phase()).isInstanceOf(Result.class);
    assertThat(step.effects()).extracting(RoundEffect::content).contains(new IslandWon(null));
  }

  @Test
  void everyCornerLiesAtOneToThreeFieldsAndHasTwoOrThreeWays() {
    assertThat(IslandMap.corners())
        .allSatisfy(corner -> {
          assertThat(IslandMap.fieldsAt(corner)).hasSizeBetween(1, 3);
          assertThat(IslandMap.neighboursOf(corner)).hasSizeBetween(2, 3);
        });
  }

  @Test
  void theTeamThatBeginsFoundsTheFirstAndTheLastVillageAndEveryPlayerTakesTurns() {
    IslandDuel duel = started();
    Team first = duel.firstTeam();
    Map<Team, Integer> founded = new HashMap<>();
    for (Team team :
        List.of(first, IslandDuel.opponentOf(first), IslandDuel.opponentOf(first), first)) {
      assertThat(duel.phase())
          .isInstanceOfSatisfying(
              Settling.class, settling -> assertThat(settling.team()).isEqualTo(team));
      int count = founded.merge(team, 1, Integer::sum);
      Nickname builder = team == Team.BLUE ? CARLA : count == 1 ? ANNA : BEN;
      duel = does(duel, builder, "village " + duel.island().freeCorners().getFirst());
    }

    assertThat(duel.phase()).isInstanceOf(Rolling.class);
    assertThat(duel.round()).isEqualTo(1);
    assertThat(duel.island().houses()).hasSize(4);
  }

  @Test
  void whoTakesTooLongGetsAGoodCorner() {
    IslandDuel duel = timeUp(started());

    int corner = duel.island().houses().getFirst().corner();
    assertThat(IslandMap.fieldsAt(corner)).hasSize(3);
  }

  @Test
  void villagesKeepTheirDistance() {
    IslandDuel duel = started();
    Nickname first = duel.firstTeam() == Team.RED ? ANNA : CARLA;
    Nickname second = duel.firstTeam() == Team.RED ? CARLA : ANNA;
    IslandDuel settled = does(duel, first, "village 42");

    assertThatThrownBy(() -> does(settled, second, "village 62"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Hier könnt ihr nicht bauen.");
  }

  @Test
  void theDiceSupplyTheHousesAtTheirFieldsAndConsoleWhoGoesAwayEmpty() {
    IslandDuel duel = started();
    int field = 0;
    int corner = IslandMap.cornersOf(field).getFirst();
    IslandField yielding = duel.island().fields().get(field);
    Island island = Island.of(duel.island().fields()).withVillage(corner, Team.RED);
    int other = yielding.number() == 1 ? 2 : 1;

    assertThat(island.yieldsOf(new IslandDice(yielding.number(), other)).get(Team.RED))
        .satisfies(stock -> assertThat(stock.of(yielding.resource())).isPositive());
    assertThat(island.yieldsOf(new IslandDice(yielding.number(), yielding.number())).get(Team.RED))
        .satisfies(stock -> assertThat(stock.of(yielding.resource())).isGreaterThanOrEqualTo(2));
    assertThat(
            island
                .withCastle(corner)
                .yieldsOf(new IslandDice(yielding.number(), yielding.number()))
                .get(Team.RED)
                .of(yielding.resource()))
        .isGreaterThanOrEqualTo(4);

    IslandDuel empty =
        timeUp(
            duel.with(Island.of(duel.island().fields()))
                .inRound(1)
                .in(new Rolling(type.timeLimit(duel).orElseThrow(), Team.RED)));
    assertThat(empty.phase())
        .isInstanceOfSatisfying(
            Harvest.class,
            harvest -> assertThat(harvest.yields().get(Team.BLUE)).isEqualTo(stock(0, 0, 1, 0)));
    assertThat(empty.stockOf(Team.BLUE)).isEqualTo(stock(2, 2, 1, 0));
  }

  @Test
  void bothTeamsBuildAtTheSameTimeAndPay() {
    IslandDuel duel = building(stock(2, 2, 1, 0), RICH);

    duel = does(duel, ANNA, "road 42 62");
    duel = does(duel, CARLA, "castle 46");

    assertThat(duel.stockOf(Team.RED)).isEqualTo(stock(1, 1, 1, 0));
    assertThat(duel.stockOf(Team.BLUE)).isEqualTo(stock(9, 9, 7, 7));
    assertThat(duel.island().pointsOf(Team.BLUE)).isEqualTo(3);
  }

  @ParameterizedTest
  @CsvSource({
    "road 62 73, Hier könnt ihr nicht bauen.",
    "road 46 66, Hier könnt ihr nicht bauen.",
    "village 73, Hier könnt ihr nicht bauen.",
    "castle 46, Hier könnt ihr nicht bauen.",
    "castle 42, Dafür reicht euer Vorrat nicht.",
    "swap WOOD STONE, Das geht beim Insel-Duell nicht.",
    "swap WOOD WOOD, Das geht beim Insel-Duell nicht.",
    "roll, Das geht beim Insel-Duell nicht.",
    "road 42, Das geht beim Insel-Duell nicht.",
    "road 42 42, Das geht beim Insel-Duell nicht.",
    "tower 42, Das geht beim Insel-Duell nicht."
  })
  void whatTheRulesForbidIsRejected(String command, String message) {
    IslandDuel duel = building(stock(2, 2, 2, 1), RICH);

    assertThatThrownBy(() -> does(duel, ANNA, command))
        .isInstanceOf(RejectionException.class)
        .hasMessage(message);
  }

  @Test
  void aRoadLeadsToTheNextVillage() {
    IslandDuel duel = building(RICH, RICH);

    duel = does(duel, ANNA, "road 42 62");
    duel = does(duel, ANNA, "road 62 73");
    duel = does(duel, ANNA, "village 73");

    assertThat(duel.island().pointsOf(Team.RED)).isEqualTo(3);
  }

  @Test
  void threeEqualCardsBringOneOfAnotherKind() {
    IslandDuel duel = does(building(stock(4, 0, 0, 0), RICH), ANNA, "swap WOOD STONE");

    assertThat(duel.stockOf(Team.RED)).isEqualTo(stock(1, 0, 0, 1));
  }

  @Test
  void theLongestRoadBringsPointsUntilTheOtherTeamHasALongerOne() {
    Island island = Island.of(started().island().fields()).withVillage(42, Team.RED);
    int[] red = {42, 62, 73, 93, 102};
    for (int index = 1; index < red.length; index += 1) {
      assertThat(island.longRoad()).isNull();
      island = withWay(island, red[index - 1], red[index], Team.RED);
    }
    assertThat(island.longRoad()).isEqualTo(Team.RED);
    assertThat(island.pointsOf(Team.RED)).isEqualTo(3);

    int[] blue = {6, 17, 37, 48, 68};
    for (int index = 1; index < blue.length; index += 1) {
      island = withWay(island, blue[index - 1], blue[index], Team.BLUE);
    }
    assertThat(island.longestRoadOf(Team.BLUE)).isEqualTo(4);
    assertThat(island.longRoad()).as("level, so it stays").isEqualTo(Team.RED);

    island = withWay(island, 68, 77, Team.BLUE);
    assertThat(island.longRoad()).isEqualTo(Team.BLUE);
  }

  private static Island withWay(Island island, int from, int to, Team team) {
    return island.withRoad(IslandRoad.between(from, to), team);
  }

  @Test
  void aVillageOfTheOtherTeamCutsARoad() {
    Island island = Island.of(started().island().fields());
    int[] way = {42, 62, 73, 93, 102};
    for (int index = 1; index < way.length; index += 1) {
      island = withWay(island, way[index - 1], way[index], Team.RED);
    }

    Island cut = island.withVillage(73, Team.BLUE);

    assertThat(cut.longestRoadOf(Team.RED)).isEqualTo(2);
    assertThat(cut.longRoad()).isNull();
    assertThat(cut.roadPlaces(Team.RED)).noneMatch(road -> road.touches(73));
  }

  @Test
  void theLongestRoadIsAnnounced() {
    IslandDuel duel = building(RICH, RICH);
    duel = does(duel, ANNA, "road 42 62");
    duel = does(duel, ANNA, "road 62 73");
    duel = does(duel, ANNA, "road 73 93");

    RoundStep<IslandDuel> step = act(duel, ANNA, RoundAction.ANSWER, "road 93 102");

    assertThat(step.effects())
        .extracting(RoundEffect::content)
        .contains(new IslandLongRoadWon(Team.RED));
  }

  @Test
  void theRoundGoesOnOnceBothTeamsAreDoneAndAnotherPlayerBuilds() {
    IslandDuel duel = building(RICH, RICH);
    assertThat(duel.builderOf(Team.RED)).contains(ANNA);

    duel = does(duel, ANNA, "done");
    assertThat(type.allows(duel, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(duel.phase()).isInstanceOf(Building.class);
    duel = does(duel, CARLA, "done");

    assertThat(duel.phase()).isInstanceOf(Rolling.class);
    assertThat(duel.round()).isEqualTo(2);
    assertThat(duel.builderOf(Team.RED)).contains(BEN);
    assertThat(duel.roller()).isNotEqualTo(duel.firstTeam());
  }

  @Test
  void whoCanBuildNothingNeedsNoTime() {
    IslandDuel duel = building(stock(1, 0, 1, 1), RICH);

    assertThat(type.allows(duel, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(building(stock(1, 0, 1, 1), stock(0, 2, 2, 1)).phase()).isInstanceOf(Rolling.class);
  }

  @Test
  void teammatesGiveTipsThatOnlyTheirTeamSees() {
    IslandDuel duel = building(RICH, RICH);

    duel = act(duel, BEN, RoundAction.SUGGEST, "road 42 62").state();

    assertThat(viewOf(duel, ANNA, Team.RED).tips()).hasSize(1);
    assertThat(viewOf(duel, CARLA, Team.BLUE).tips()).isEmpty();
    assertThat(type.viewFor(duel, new Viewer.Spectator()).tips()).isEmpty();
    assertThat(type.allows(duel, BEN, RoundAction.ANSWER)).isFalse();

    duel = does(duel, ANNA, "road 42 62");
    assertThat(viewOf(duel, ANNA, Team.RED).tips()).as("the place is taken").isEmpty();
  }

  private IslandDuelView viewOf(IslandDuel duel, Nickname player, Team team) {
    return type.viewFor(duel, new Viewer.Player(player, team));
  }

  @Test
  void onlyTheOwnTeamSeesItsPlacesToBuild() {
    IslandDuel duel = building(RICH, RICH);

    assertThat(viewOf(duel, ANNA, Team.RED).places().castles()).containsExactly(42, 104);
    assertThat(viewOf(duel, CARLA, Team.BLUE).places().castles()).containsExactly(46, 108);
    assertThat(type.viewFor(duel, new Viewer.Spectator()).places()).isNull();
  }

  @Test
  void theTeamThatReachesTheTargetWins() {
    IslandDuel duel = building(RICH, RICH);
    duel =
        new IslandDuel(
            new IslandDuelSettings(12, 5, 40, 20),
            duel.teams(),
            duel.seed(),
            duel.firstTeam(),
            duel.island(),
            duel.stocks(),
            duel.round(),
            duel.tips(),
            duel.phase());
    duel = does(duel, ANNA, "castle 42");
    duel = does(duel, ANNA, "castle 104");
    duel = does(duel, ANNA, "road 42 62");
    duel = does(duel, ANNA, "road 62 73");
    duel = does(duel, ANNA, "village 73");
    duel = does(duel, ANNA, "done");
    assertThat(duel.phase()).as("blue still builds").isInstanceOf(Building.class);

    RoundStep<IslandDuel> step = act(duel, CARLA, RoundAction.ANSWER, "done");

    assertThat(step.state().phase()).isInstanceOf(Result.class);
    assertThat(step.effects()).extracting(RoundEffect::content).contains(new IslandWon(Team.RED));
    assertThat(type.pointsOnceOver(timeUp(step.state())))
        .contains(Map.of(Team.RED, 20, Team.BLUE, 0));
  }

  @Test
  void aDrawBringsBothTeamsThePoints() {
    IslandDuel duel = building(RICH, RICH);

    assertThat(duel.in(new Over()).roundPoints()).isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 20));
  }

  @Test
  void removedPlayersDoNotStopTheRound() {
    IslandDuel duel = building(RICH, RICH);

    duel = type.handle(duel, new PlayerLeft(ANNA, now)).state();
    assertThat(type.allows(duel, BEN, RoundAction.ANSWER)).isTrue();

    duel = does(duel, BEN, "done");
    duel = type.handle(duel, new PlayerLeft(CARLA, now)).state();
    assertThat(duel.phase()).as("nobody is left to build for blue").isInstanceOf(Rolling.class);
    assertThat(type.allows(duel, BEN, RoundAction.ANSWER)).isTrue();

    duel = type.handle(duel, new PlayerLeft(BEN, now)).state();
    assertThat(type.pointsOnceOver(duel)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @ParameterizedTest
  @CsvSource({"3, 8, 40, 20", "26, 8, 40, 20", "12, 4, 40, 20", "12, 21, 40, 20"})
  void settingsOutOfRangeAreRejected(int rounds, int target, int seconds, int points) {
    assertThatThrownBy(() -> new IslandDuelSettings(rounds, target, seconds, points))
        .isInstanceOf(RejectionException.class);
  }

  @ParameterizedTest
  @EnumSource(BotLevel.class)
  void botsPlayWholeDuelsByTheRulesAndTheStateSurvivesARestart(BotLevel level) {
    Map<Team, List<Nickname>> teams = Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA));
    LongStream.range(0, 15)
        .forEach(seed -> {
          IslandDuel duel =
              type.start(type.defaultSettings(), new RoundStart(teams, START, seed * 7919));
          var phases = new HashSet<Class<?>>();
          for (int step = 0; type.pointsOnceOver(duel).isEmpty(); step += 1) {
            assertThat(step).isLessThan(1000);
            if (phases.add(duel.phase().getClass())) {
              assertThat(JSON.readValue(JSON.writeValueAsString(duel), type.stateType()))
                  .isEqualTo(duel);
            }
            duel = nextStep(duel, level);
          }
          assertThat(duel.island().houses().size()).isGreaterThan(4);
          assertThat(phases).hasSize(5);
        });
  }

  private IslandDuel nextStep(IslandDuel duel, BotLevel level) {
    for (Nickname bot : List.of(ANNA, CARLA)) {
      Optional<BotMove> move = type.botMove(duel, bot, level);
      if (move.isPresent()) {
        assertThat(move.get().at()).isAfterOrEqualTo(type.timeLimit(duel).orElseThrow().start());
        type.checkInput(duel, bot, move.get().action(), move.get().input());
        return type.handle(
                duel,
                new PlayerActed(bot, move.get().action(), move.get().input(), move.get().at()))
            .state();
      }
    }
    return timeUp(duel);
  }
}
