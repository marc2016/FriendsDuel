package de.friendsduel.round.towerdefense;

import static de.friendsduel.round.towerdefense.OpponentsTest.ANNA;
import static de.friendsduel.round.towerdefense.OpponentsTest.BEN;
import static de.friendsduel.round.towerdefense.OpponentsTest.CARLA;
import static de.friendsduel.round.towerdefense.OpponentsTest.DIRK;
import static de.friendsduel.round.towerdefense.OpponentsTest.FOUR;
import static de.friendsduel.round.towerdefense.PathsTest.at;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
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
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.towerdefense.TowerDefenseEffect.TowerDefenseBreakthrough;
import de.friendsduel.round.towerdefense.TowerDefenseEffect.TowerDefenseFinalWhistle;
import de.friendsduel.round.towerdefense.TowerDefensePhase.FinalWhistle;
import de.friendsduel.round.towerdefense.TowerDefensePhase.Playing;
import de.friendsduel.round.towerdefense.TowerDefenseView.TowerDefenseField;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TowerDefenseRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START_AT = Instant.parse("2026-12-18T20:00:00Z");
  private static final TowerDefenseRoundType TYPE = new TowerDefenseRoundType();
  private static final TowerDefenseSettings TEAM = TYPE.defaultSettings();
  private static final TowerDefenseSettings PER_PLAYER =
      new TowerDefenseSettings(180, TowerDefenseSettings.PLAYER_FIELDS, 20);
  private static final int SMALL = TowerDefenseRules.PLAYER_FIELD_WIDTH;

  private static TowerDefense started(TowerDefenseSettings settings) {
    return TYPE.start(settings, new RoundStart(FOUR, START_AT, 7));
  }

  private static RoundInput cannon(int place) {
    return new RoundInput("cannon", place);
  }

  private static RoundInput barrier(int place) {
    return new RoundInput("barrier", place);
  }

  private static RoundInput monster() {
    return new RoundInput("monster", null);
  }

  private static PlayerActed acted(Nickname player, RoundInput input) {
    return new PlayerActed(player, RoundAction.SUGGEST, input, START_AT.plusMillis(500));
  }

  private static TowerDefense act(TowerDefense state, Nickname player, RoundInput input) {
    TYPE.checkInput(state, player, RoundAction.SUGGEST, input);
    return TYPE.handle(state, acted(player, input)).state();
  }

  private static RoundStep<TowerDefense> tick(TowerDefense state) {
    return TYPE.handle(state, new WakeUp(TYPE.wakeUpAt(state).orElseThrow()));
  }

  private static TowerDefense ticks(TowerDefense state, int count) {
    TowerDefense ticked = state;
    for (int i = 0; i < count; i++) {
      ticked = tick(ticked).state();
    }
    return ticked;
  }

  private static Field fieldOf(TowerDefense state, String id) {
    return state.field(id).orElseThrow();
  }

  private static Field carlasField(TowerDefense state) {
    return fieldOf(state, "player:Carla");
  }

  /** Carla's field with these buildings and enough coins for everything. */
  private static TowerDefense withCarlasBuildings(
      TowerDefense state, TowerDefenseBuildingKind kind, int... places) {
    TowerDefense built = state;
    for (int place : places) {
      Field field = carlasField(built);
      built = replace(built, field.withCoins(field.coins() + kind.price()));
      built = act(built, CARLA, new RoundInput(kind.name().toLowerCase(), place));
    }
    return built;
  }

  private static TowerDefense replace(TowerDefense state, Field changed) {
    return new TowerDefense(
        state.settings(),
        state.teams(),
        state.colours(),
        state.removed(),
        state.fields().stream()
            .map(field -> field.id().equals(changed.id()) ? changed : field)
            .toList(),
        state.breakthroughs(),
        state.nextMonster(),
        state.nextTick(),
        state.phase(),
        state.purchases());
  }

  private static void rejected(TowerDefense state, Nickname player, RoundInput input, String why) {
    assertThatThrownBy(() -> TYPE.checkInput(state, player, RoundAction.SUGGEST, input))
        .isInstanceOf(RejectionException.class)
        .hasMessage(why);
  }

  @Nested
  class Settings {

    @Test
    void aNewEntryStartsWith180SecondsTeamFieldsAnd20Points() {
      assertThat(TYPE.name()).isEqualTo("Turmverteidigung");
      assertThat(TYPE.offered()).isTrue();
      assertThat(TYPE.defaultSettings()).isEqualTo(new TowerDefenseSettings(180, "team", 20));
    }

    @Test
    void invalidValuesAreRejectedWithTheReason() {
      assertThatThrownBy(() -> new TowerDefenseSettings(59, "team", 20))
          .hasMessage("Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.");
      assertThatThrownBy(() -> new TowerDefenseSettings(601, "team", 20))
          .hasMessage("Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.");
      assertThatThrownBy(() -> new TowerDefenseSettings(180, "team", 0))
          .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
      assertThatThrownBy(() -> new TowerDefenseSettings(180, "team", 101))
          .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
      assertThatThrownBy(() -> new TowerDefenseSettings(180, "chaos", 20))
          .hasMessage("Dieses Spielfeld gibt es nicht.");
    }

    @Test
    void theRoundLastsTheSetTime() {
      TowerDefense state =
          TYPE.start(
              new TowerDefenseSettings(120, "player", 30), new RoundStart(FOUR, START_AT, 1));

      assertThat(TYPE.timeLimit(state))
          .hasValue(new TimeLimit(START_AT, START_AT.plusSeconds(120)));
      assertThat(state.fields()).hasSize(4);
    }
  }

  @Nested
  class Start {

    @Test
    void withTeamFieldsEachTeamGetsAnEmptyFieldWithCoinsForBothPlayers() {
      TowerDefense state = started(TEAM);

      assertThat(state.fields())
          .extracting(Field::id, Field::width, Field::coins)
          .containsExactly(
              org.assertj.core.groups.Tuple.tuple("team:RED", 15, 80),
              org.assertj.core.groups.Tuple.tuple("team:BLUE", 15, 80));
      assertThat(state.fields()).allMatch(field -> field.buildings().isEmpty());
    }

    @Test
    void withAFieldPerPlayerEveryoneGetsSevenColumns() {
      TowerDefense state = started(PER_PLAYER);

      assertThat(state.fields())
          .extracting(Field::id)
          .containsExactly("player:Anna", "player:Ben", "player:Carla", "player:Dirk");
      assertThat(state.fields()).allMatch(field -> field.width() == 7 && field.coins() == 40);
    }

    @Test
    void everyPlayerGetsAColourOfHisOwn() {
      TowerDefense state = started(TEAM);

      Set<String> colours = new HashSet<>();
      for (Nickname player : List.of(ANNA, BEN, CARLA, DIRK)) {
        colours.add(state.colourOf(player));
      }
      assertThat(colours).hasSize(4).isSubsetOf(TowerDefenseRules.MONSTER_COLOURS);
    }

    @Test
    void anotherRoundDrawsTheColoursAgain() {
      Set<String> annasColours = new HashSet<>();
      IntStream.range(0, 20)
          .forEach(seed ->
              annasColours.add(
                  TYPE.start(TEAM, new RoundStart(FOUR, START_AT, seed)).colourOf(ANNA)));

      assertThat(annasColours).hasSizeGreaterThan(1);
    }
  }

  @Nested
  class Coins {

    @Test
    void everyTickBringsTwoCoins() {
      TowerDefense state = ticks(started(PER_PLAYER), 10);

      assertThat(fieldOf(state, "player:Anna").coins()).isEqualTo(60);
    }

    @Test
    void theTeamFundGetsTheIncomeOfAllItsPlayers() {
      TowerDefense state = ticks(started(TEAM), 10);

      assertThat(fieldOf(state, "team:RED").coins()).isEqualTo(120);

      TowerDefense built = act(state, BEN, cannon(at(3, 3, 15)));
      assertThat(fieldOf(built, "team:RED").coins()).isEqualTo(90);
      assertThat(TYPE.viewFor(built, new Viewer.Player(ANNA, Team.RED)).fields().getFirst().coins())
          .isEqualTo(90);
    }

    @Test
    void tooFewCoinsAreRejected() {
      TowerDefense state = started(PER_PLAYER);
      state = replace(state, fieldOf(state, "player:Anna").withCoins(25));

      rejected(state, ANNA, cannon(at(3, 3)), "Dafür reichen die Münzen nicht.");
      assertThat(fieldOf(state, "player:Anna").coins()).isEqualTo(25);
    }
  }

  @Nested
  class Building {

    @Test
    void aCannonCostsThirtyAndEveryoneSeesIt() {
      TowerDefense state = act(started(PER_PLAYER), CARLA, cannon(at(3, 3)));

      assertThat(carlasField(state).coins()).isEqualTo(10);
      TowerDefenseField seen =
          TYPE.viewFor(state, new Viewer.Spectator()).fields().stream()
              .filter(field -> field.id().equals("player:Carla"))
              .findFirst()
              .orElseThrow();
      assertThat(seen.buildings())
          .containsExactly(
              new TowerDefenseView.TowerDefenseBuilding(at(3, 3), TowerDefenseBuildingKind.CANNON));
    }

    @Test
    void twoPlayersBuildOnTheirTeamField() {
      TowerDefense state = started(TEAM);
      state = act(state, CARLA, barrier(at(2, 5, 15)));
      state = act(state, DIRK, cannon(at(9, 5, 15)));

      assertThat(fieldOf(state, "team:BLUE").buildings()).hasSize(2);
      assertThat(fieldOf(state, "team:BLUE").coins()).isEqualTo(40);
    }

    @Test
    void theLastGapStaysOpen() {
      TowerDefense state =
          withCarlasBuildings(
              started(PER_PLAYER),
              TowerDefenseBuildingKind.BARRIER,
              at(2, 5),
              at(3, 5),
              at(4, 5),
              at(5, 5),
              at(6, 5),
              at(7, 5));
      int coins = carlasField(state).coins();

      rejected(state, CARLA, barrier(at(1, 5)), "Dann gäbe es keinen Weg mehr.");
      assertThat(carlasField(state).coins()).isEqualTo(coins);
    }

    @Test
    void aMonsterIsNeverLockedIn() {
      TowerDefense state = started(PER_PLAYER);
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  100,
                  List.of(
                      new de.friendsduel.round.towerdefense.Building(
                          at(2, 1), TowerDefenseBuildingKind.BARRIER)),
                  List.of(new Monster(1, ANNA, Team.RED, at(1, 1), 40)),
                  List.of(),
                  0));

      rejected(state, CARLA, barrier(at(1, 2)), "Dann gäbe es keinen Weg mehr.");
    }

    @Test
    void invalidPlacesAreRejected() {
      TowerDefense state =
          withCarlasBuildings(started(PER_PLAYER), TowerDefenseBuildingKind.CANNON, at(3, 3));
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  40,
                  field.buildings(),
                  List.of(new Monster(1, ANNA, Team.RED, at(4, 6), 40)),
                  List.of(),
                  0));

      rejected(state, CARLA, barrier(at(3, 3)), "Hier steht schon etwas.");
      rejected(state, CARLA, barrier(at(4, 6)), "Hier ist gerade ein Monster.");
      rejected(state, CARLA, barrier(at(4, 1)), "Tor und Ziel bleiben frei.");
      rejected(state, CARLA, barrier(at(4, 14)), "Tor und Ziel bleiben frei.");
      rejected(state, CARLA, barrier(98), "Diesen Platz gibt es nicht.");
      rejected(state, CARLA, barrier(-1), "Diesen Platz gibt es nicht.");
      rejected(state, CARLA, new RoundInput("barrier", null), "Diesen Platz gibt es nicht.");
      rejected(state, CARLA, new RoundInput("tower", 3), "Diesen Spielzug gibt es nicht.");
    }
  }

  @Nested
  class Monsters {

    @Test
    void aSentMonsterAppearsOnTheGateInTheNextTickInTheSendersColour() {
      TowerDefense state = act(started(PER_PLAYER), ANNA, monster());

      assertThat(fieldOf(state, "player:Anna").coins()).isEqualTo(35);
      assertThat(carlasField(state).monsters()).isEmpty();
      state = tick(state).state();
      assertThat(carlasField(state).monsters())
          .singleElement()
          .satisfies(monster -> {
            assertThat(monster.place()).isEqualTo(at(4, 1));
            assertThat(monster.sender()).isEqualTo(ANNA);
          });
    }

    @Test
    void aFullFieldTakesNoMoreMonsters() {
      TowerDefense state = started(PER_PLAYER);
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  40,
                  List.of(),
                  IntStream.range(0, 30)
                      .mapToObj(n -> new Monster(n, ANNA, Team.RED, at(4, 3), 40))
                      .toList(),
                  List.of(),
                  0));

      rejected(state, ANNA, monster(), "Das Feld von Carla ist voll.");
    }

    @Test
    void onAnEmptyFieldAMonsterBreaksThrough14TicksAfterItAppears() {
      TowerDefense state = tick(act(started(PER_PLAYER), ANNA, monster())).state();

      state = ticks(state, 13);
      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::place)
          .isEqualTo(at(4, 14));
      RoundStep<TowerDefense> step = tick(state);

      assertThat(carlasField(step.state()).monsters()).isEmpty();
      assertThat(carlasField(step.state()).letThrough()).isEqualTo(1);
      assertThat(step.state().breakthroughs()).containsEntry(Team.RED, 1);
      assertThat(step.effects())
          .containsExactly(
              new ForEveryone(
                  new TowerDefenseBreakthrough("player:Carla", "Anna", Team.RED, Team.BLUE)));
    }

    @Test
    void barriersMakeItTwentyTicks() {
      TowerDefense state =
          withCarlasBuildings(
              started(PER_PLAYER),
              TowerDefenseBuildingKind.BARRIER,
              at(2, 5),
              at(3, 5),
              at(4, 5),
              at(5, 5),
              at(6, 5),
              at(7, 5));
      state = tick(act(state, ANNA, monster())).state();

      state = ticks(state, 19);
      assertThat(state.breakthroughs()).containsEntry(Team.RED, 0);
      state = tick(state).state();
      assertThat(state.breakthroughs()).containsEntry(Team.RED, 1);
    }

    @Test
    void aNewBarrierLeadsTheMonsterAround() {
      TowerDefense state = started(PER_PLAYER);
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  40,
                  List.of(),
                  List.of(new Monster(1, ANNA, Team.RED, at(4, 6), 40)),
                  List.of(),
                  0));

      state = tick(act(state, CARLA, barrier(at(4, 7)))).state();

      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::place)
          .isEqualTo(at(3, 6));
    }
  }

  @Nested
  class Cannons {

    @Test
    void oneCannonStopsASingleMonsterOnRowFour() {
      TowerDefense state =
          withCarlasBuildings(started(PER_PLAYER), TowerDefenseBuildingKind.CANNON, at(3, 3));
      state = tick(act(state, ANNA, monster())).state();
      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::health)
          .isEqualTo(30);

      state = ticks(state, 2);
      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::place, Monster::health)
          .containsExactly(at(4, 3), 10);
      state = ticks(state, 1);
      assertThat(carlasField(state).monsters()).isEmpty();

      state = ticks(state, 20);
      assertThat(state.breakthroughs()).containsEntry(Team.RED, 0);
    }

    @Test
    void twoMonstersAgainstOneCannon() {
      TowerDefense state =
          withCarlasBuildings(started(PER_PLAYER), TowerDefenseBuildingKind.CANNON, at(3, 3));
      state = act(act(state, ANNA, monster()), ANNA, monster());
      state = ticks(state, 4);

      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::place, Monster::health)
          .containsExactly(at(4, 4), 40);
      state = ticks(state, 2);
      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::health)
          .isEqualTo(30);

      state = ticks(state, 9);
      assertThat(state.breakthroughs()).containsEntry(Team.RED, 1);
    }

    @Test
    void aCannonAimsAtTheMonsterClosestToTheGoal() {
      TowerDefense state =
          withCarlasBuildings(started(PER_PLAYER), TowerDefenseBuildingKind.CANNON, at(5, 3));
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  40,
                  field.buildings(),
                  List.of(
                      new Monster(1, ANNA, Team.RED, at(4, 1), 40),
                      new Monster(2, ANNA, Team.RED, at(4, 3), 40)),
                  List.of(),
                  0));

      state = tick(state).state();

      assertThat(carlasField(state).monsters())
          .extracting(Monster::place, Monster::health)
          .containsExactly(
              org.assertj.core.groups.Tuple.tuple(at(4, 2), 40),
              org.assertj.core.groups.Tuple.tuple(at(4, 4), 30));
    }

    @Test
    void aNewMonsterIsHitInTheSameTick() {
      TowerDefense state =
          withCarlasBuildings(started(PER_PLAYER), TowerDefenseBuildingKind.CANNON, at(3, 2));
      state = tick(act(state, ANNA, monster())).state();

      assertThat(carlasField(state).monsters())
          .singleElement()
          .extracting(Monster::health)
          .isEqualTo(30);
    }
  }

  @Nested
  class TheEnd {

    @Test
    void ticksComeOnceASecondUntilTheEnd() {
      TowerDefense state = started(TEAM);
      assertThat(TYPE.wakeUpAt(state)).hasValue(START_AT.plusSeconds(1));

      state = ticks(state, 179);
      assertThat(TYPE.wakeUpAt(state)).hasValue(START_AT.plusSeconds(180));
      state = tick(state).state();
      assertThat(TYPE.wakeUpAt(state)).isEmpty();
      assertThat(fieldOf(state, "team:RED").coins()).isEqualTo(80 + 180 * 4);
    }

    @Test
    void moreBreakthroughsWin() {
      TowerDefense state = withBreakthroughs(started(TEAM), 7, 4);

      RoundStep<TowerDefense> whistle = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(180)));

      assertThat(whistle.state().phase())
          .isEqualTo(
              new FinalWhistle(
                  new TimeLimit(START_AT.plusSeconds(180), START_AT.plusSeconds(188)),
                  List.of(Team.RED)));
      assertThat(whistle.effects())
          .containsExactly(
              new ForEveryone(
                  new TowerDefenseFinalWhistle(
                      List.of(Team.RED), Map.of(Team.RED, 7, Team.BLUE, 4))));
      assertThat(TYPE.pointsOnceOver(whistle.state())).isEmpty();
      assertThat(TYPE.wakeUpAt(whistle.state())).isEmpty();
      assertThat(TYPE.allows(whistle.state(), ANNA, RoundAction.SUGGEST)).isFalse();
      assertThat(TYPE.viewFor(whistle.state(), new Viewer.Spectator()).winners())
          .containsExactly(Team.RED);

      TowerDefense over =
          TYPE.handle(whistle.state(), new TimeUp(START_AT.plusSeconds(188))).state();
      assertThat(TYPE.pointsOnceOver(over)).hasValue(Map.of(Team.RED, 20));
    }

    @Test
    void aDrawGivesBothTeamsThePoints() {
      TowerDefense state = withBreakthroughs(started(TEAM), 3, 3);
      state = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(180))).state();
      state = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(188))).state();

      assertThat(TYPE.pointsOnceOver(state)).hasValue(Map.of(Team.RED, 20, Team.BLUE, 20));
    }

    @Test
    void aMonsterOnTheGoalAtTheWhistleDoesNotCount() {
      TowerDefense state = started(PER_PLAYER);
      Field field = carlasField(state);
      state =
          replace(
              state,
              new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  40,
                  List.of(),
                  List.of(new Monster(1, ANNA, Team.RED, at(4, 14), 40)),
                  List.of(),
                  0));

      state = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(180))).state();
      state = TYPE.handle(state, new WakeUp(START_AT.plusSeconds(181))).state();
      state = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(188))).state();

      assertThat(TYPE.pointsOnceOver(state)).hasValue(Map.of(Team.RED, 20, Team.BLUE, 20));
    }

    private TowerDefense withBreakthroughs(TowerDefense state, int red, int blue) {
      return new TowerDefense(
          state.settings(),
          state.teams(),
          state.colours(),
          state.removed(),
          state.fields(),
          Map.of(Team.RED, red, Team.BLUE, blue),
          state.nextMonster(),
          state.nextTick(),
          state.phase(),
          state.purchases());
    }
  }

  @Nested
  class Players {

    @Test
    void onlyPlayersOfTheRoundMayMove() {
      TowerDefense state = started(TEAM);

      assertThat(TYPE.allows(state, ANNA, RoundAction.SUGGEST)).isTrue();
      assertThat(TYPE.allows(state, ANNA, RoundAction.ANSWER)).isFalse();
      assertThat(TYPE.allows(state, ANNA, RoundAction.BUZZ)).isFalse();
      assertThat(TYPE.allows(state, new Nickname("Fritz"), RoundAction.SUGGEST)).isFalse();
    }

    @Test
    void aRemovedPlayerLeavesTheTeamFieldWithLessIncome() {
      TowerDefense state = act(started(TEAM), CARLA, cannon(at(3, 3, 15)));
      state = act(state, CARLA, monster());

      state = TYPE.handle(state, new PlayerLeft(CARLA, START_AT.plusMillis(700))).state();

      Field blue = fieldOf(state, "team:BLUE");
      assertThat(blue.buildings()).hasSize(1);
      assertThat(blue.coins()).isEqualTo(45);
      assertThat(fieldOf(state, "team:RED").waiting()).isEmpty();
      assertThat(TYPE.allows(state, CARLA, RoundAction.SUGGEST)).isFalse();
      assertThat(fieldOf(tick(state).state(), "team:BLUE").coins()).isEqualTo(47);
    }

    @Test
    void aTeamWithoutPlayersLetsTheRoundGoOn() {
      TowerDefense state =
          TYPE.start(
              TEAM,
              new RoundStart(
                  Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA)), START_AT, 3));

      state = TYPE.handle(state, new PlayerLeft(CARLA, START_AT.plusMillis(700))).state();

      assertThat(TYPE.wakeUpAt(state)).isPresent();
      assertThat(TYPE.pointsOnceOver(state)).isEmpty();
      rejected(state, ANNA, monster(), "Es gibt kein Gegnerfeld.");
      assertThat(
              TYPE.viewFor(state, new Viewer.Player(ANNA, Team.RED))
                  .players()
                  .getFirst()
                  .opponentField())
          .isNull();
    }

    @Test
    void withAFieldPerPlayerTheFieldOfARemovedPlayerGoes() {
      TowerDefense state = started(PER_PLAYER);
      state =
          new TowerDefense(
              state.settings(),
              state.teams(),
              state.colours(),
              state.removed(),
              state.fields(),
              Map.of(Team.RED, 2, Team.BLUE, 0),
              state.nextMonster(),
              state.nextTick(),
              state.phase(),
              state.purchases());

      state = TYPE.handle(state, new PlayerLeft(CARLA, START_AT.plusMillis(700))).state();

      assertThat(state.field("player:Carla")).isEmpty();
      assertThat(state.assignmentOf(ANNA).orElseThrow().opponentField()).hasValue("player:Dirk");
      assertThat(state.assignmentOf(DIRK).orElseThrow().opponentField()).hasValue("player:Anna");
      assertThat(state.breakthroughs()).containsEntry(Team.RED, 2);
    }
  }

  @Nested
  class Views {

    @Test
    void everyoneSeesEverythingAndPlayersTheirName() {
      TowerDefense state = act(started(PER_PLAYER), ANNA, cannon(at(2, 2)));

      TowerDefenseView carla = TYPE.viewFor(state, new Viewer.Player(CARLA, Team.BLUE));
      TowerDefenseView spectator = TYPE.viewFor(state, new Viewer.Spectator());

      assertThat(carla.me()).isEqualTo("Carla");
      assertThat(spectator.me()).isNull();
      assertThat(carla.fields()).isEqualTo(spectator.fields());
      assertThat(carla.fields().getFirst().coins()).isEqualTo(10);
      assertThat(carla.fields().getFirst().buildings()).hasSize(1);
      assertThat(carla.fields().getFirst().path()).hasSize(14);
      assertThat(carla.players())
          .extracting(TowerDefenseView.TowerDefensePlayer::nickname)
          .containsExactly("Anna", "Ben", "Carla", "Dirk");
      assertThat(carla.players().get(2).opponentField()).isEqualTo("player:Anna");
      assertThat(carla.phase()).isEqualTo("playing");
      assertThat(carla.rules().cannon()).isEqualTo(30);
    }

    @Test
    void aRunningRoundSurvivesARestart() {
      TowerDefense state = act(started(PER_PLAYER), CARLA, cannon(at(1, 3)));
      state = ticks(act(state, ANNA, monster()), 3);

      String json = JSON.writeValueAsString(state);
      TowerDefense restored = JSON.readValue(json, TowerDefense.class);

      assertThat(restored).isEqualTo(state);
      assertThat(TYPE.wakeUpAt(restored)).isEqualTo(TYPE.wakeUpAt(state));
      assertThat(tick(restored).state()).isEqualTo(tick(state).state());
      assertThat(restored.phase()).isInstanceOf(Playing.class);
    }
  }

  @Test
  void eventsAfterTheEndChangeNothing() {
    TowerDefense state = started(TEAM);
    state = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(180))).state();
    TowerDefense over = TYPE.handle(state, new TimeUp(START_AT.plusSeconds(188))).state();

    for (RoundEvent event :
        List.<RoundEvent>of(
            new WakeUp(START_AT.plusSeconds(189)),
            new PlayerLeft(ANNA, START_AT.plusSeconds(189)))) {
      assertThat(TYPE.handle(over, event).state()).isEqualTo(over);
    }
  }
}
