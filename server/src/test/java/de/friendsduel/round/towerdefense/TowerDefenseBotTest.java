package de.friendsduel.round.towerdefense;

import static de.friendsduel.round.towerdefense.OpponentsTest.ANNA;
import static de.friendsduel.round.towerdefense.OpponentsTest.BEN;
import static de.friendsduel.round.towerdefense.OpponentsTest.CARLA;
import static de.friendsduel.round.towerdefense.OpponentsTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class TowerDefenseBotTest {

  private static final Instant START_AT = Instant.parse("2026-12-18T20:00:00Z");
  private static final TowerDefenseRoundType TYPE = new TowerDefenseRoundType();
  private static final Map<Team, List<Nickname>> DUEL =
      Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA));

  private record Due(Nickname bot, BotMove move) {}

  /** Plays a round like the platform: always the earliest move, ticks in between. */
  private static TowerDefense played(TowerDefense start, Map<Nickname, BotLevel> bots) {
    TowerDefense state = start;
    while (TYPE.wakeUpAt(state).isPresent()) {
      Instant tick = TYPE.wakeUpAt(state).orElseThrow();
      TowerDefense now = state;
      Optional<Due> next =
          bots.entrySet().stream()
              .flatMap(bot ->
                  TYPE.botMove(now, bot.getKey(), bot.getValue()).stream()
                      .map(move -> new Due(bot.getKey(), move)))
              .filter(due -> due.move().at().isBefore(tick))
              .min(Comparator.comparing(due -> due.move().at()));
      if (next.isEmpty()) {
        state = TYPE.handle(state, new WakeUp(tick)).state();
        continue;
      }
      BotMove move = next.get().move();
      Nickname bot = next.get().bot();
      TYPE.checkInput(state, bot, move.action(), move.input());
      Instant tickBefore = tick.minus(TowerDefenseRules.TICK);
      Instant at = move.at().isBefore(tickBefore) ? tickBefore : move.at();
      state = TYPE.handle(state, new PlayerActed(bot, move.action(), move.input(), at)).state();
    }
    return state;
  }

  private static TowerDefense started(
      String fieldMode, Map<Team, List<Nickname>> teams, int secondsLater) {
    return TYPE.start(
        new TowerDefenseSettings(180, fieldMode, 20),
        new RoundStart(teams, START_AT.plusSeconds(secondsLater), 7));
  }

  private static Field fieldOf(TowerDefense state, Team team) {
    return state.fields().stream().filter(field -> field.team() == team).findFirst().orElseThrow();
  }

  private static int wins(BotLevel red, BotLevel blue, int rounds) {
    return (int)
        IntStream.range(0, rounds)
            .mapToObj(round ->
                played(
                    started(TowerDefenseSettings.TEAM_FIELDS, DUEL, round * 1000),
                    Map.of(ANNA, red, CARLA, blue)))
            .filter(state -> state.winners().equals(List.of(Team.RED)))
            .count();
  }

  @ParameterizedTest
  @ValueSource(strings = {TowerDefenseSettings.TEAM_FIELDS, TowerDefenseSettings.PLAYER_FIELDS})
  void aBotHasAFieldBuildsOnItAndAttacks(String fieldMode) {
    TowerDefense state = started(fieldMode, DUEL, 0);
    assertThat(state.assignmentOf(ANNA).orElseThrow().opponentField()).isPresent();

    state = played(state, Map.of(CARLA, BotLevel.MEDIUM));

    assertThat(fieldOf(state, Team.BLUE).buildings())
        .extracting(Building::kind)
        .contains(TowerDefenseBuildingKind.CANNON, TowerDefenseBuildingKind.BARRIER);
    assertThat(state.breakthroughs().get(Team.BLUE)).isGreaterThan(10);
  }

  @ParameterizedTest
  @EnumSource(BotLevel.class)
  void everyBotLeavesItsOpponentTimeToBuildFirst(BotLevel level) {
    TowerDefense state = started(TowerDefenseSettings.TEAM_FIELDS, DUEL, 0);

    TYPE.botMove(state, CARLA, level)
        .ifPresent(move -> assertThat(move.at()).isAfter(START_AT.plusMillis(900)));
    state = played(state, Map.of(CARLA, level));

    assertThat(state.purchasesOf(CARLA).orElseThrow().built()).isGreaterThan(3);
  }

  @ParameterizedTest
  @CsvSource({"HARD,EASY", "HARD,MEDIUM", "MEDIUM,EASY"})
  void theStrongerBotUsuallyWins(BotLevel stronger, BotLevel weaker) {
    int wins = wins(stronger, weaker, 15);
    int losses = wins(weaker, stronger, 15);

    assertThat(wins).isGreaterThan(2 * losses);
  }

  @Test
  void aBotSpendsOnlyItsOwnShareOfTheTeamCoins() {
    TowerDefense state =
        started(
            TowerDefenseSettings.TEAM_FIELDS,
            Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)),
            0);

    state = played(state, Map.of(BEN, BotLevel.HARD));

    int share = TowerDefenseRules.START_COINS + TowerDefenseRules.INCOME * 180;
    assertThat(state.purchasesOf(BEN).orElseThrow().spent()).isLessThanOrEqualTo(share);
    assertThat(fieldOf(state, Team.RED).coins()).isGreaterThanOrEqualTo(share);
  }

  @Test
  void aBotSendsNoMonsterThatCannotGetThroughAnyMore() {
    TowerDefense state = started(TowerDefenseSettings.TEAM_FIELDS, DUEL, 0);

    state = played(state, Map.of(CARLA, BotLevel.HARD));

    assertThat(fieldOf(state, Team.RED).monsters()).isEmpty();
    assertThat(fieldOf(state, Team.RED).waiting()).isEmpty();
  }

  @Test
  void theSameMomentGivesTheSameMoveAndAMoveIsNotRepeatedAtOnce() {
    TowerDefense state = started(TowerDefenseSettings.TEAM_FIELDS, DUEL, 0);
    while (TYPE.botMove(state, CARLA, BotLevel.MEDIUM).isEmpty()) {
      state = TYPE.handle(state, new WakeUp(state.nextTick())).state();
    }
    BotMove move = TYPE.botMove(state, CARLA, BotLevel.MEDIUM).orElseThrow();
    assertThat(TYPE.botMove(state, CARLA, BotLevel.MEDIUM)).hasValue(move);

    state =
        TYPE.handle(state, new PlayerActed(CARLA, move.action(), move.input(), move.at())).state();

    TYPE.botMove(state, CARLA, BotLevel.MEDIUM)
        .ifPresent(next ->
            assertThat(Duration.between(move.at(), next.at()))
                .isGreaterThanOrEqualTo(Duration.ofMillis(300)));
  }

  @Test
  void aRoundSavedBeforeBotsPlayedAlongGoesOn() {
    JsonMapper json = JsonMapper.builder().build();
    TowerDefense state = started(TowerDefenseSettings.TEAM_FIELDS, DUEL, 0);
    String saved = json.writeValueAsString(state).replace(",\"purchases\":[]", "");
    assertThat(saved).doesNotContain("purchases");

    assertThat(json.readValue(saved, TowerDefense.class)).isEqualTo(state);
  }
}
