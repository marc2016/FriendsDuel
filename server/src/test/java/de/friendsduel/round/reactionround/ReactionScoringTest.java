package de.friendsduel.round.reactionround;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.reactionround.HeatResult.Ranked;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ReactionScoringTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  static Map<Nickname, Team> fourPlayers() {
    Map<Nickname, Team> players = new LinkedHashMap<>();
    players.put(ANNA, Team.RED);
    players.put(BEN, Team.RED);
    players.put(CARLA, Team.BLUE);
    players.put(DIRK, Team.BLUE);
    return players;
  }

  private static HeatResult score(Press... presses) {
    return ReactionScoring.score(fourPlayers(), List.of(presses), 10);
  }

  @Test
  void theFastestWins() {
    HeatResult result =
        score(
            new Press(ANNA, 312), new Press(BEN, 287), new Press(CARLA, 241), new Press(DIRK, 305));

    assertThat(result.ranking().getFirst().player()).isEqualTo(CARLA);
    assertThat(result.ranking().getFirst().winner()).isTrue();
    assertThat(result.winners()).containsExactly(Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.BLUE, 10));
  }

  @Test
  void aTieBetweenTheTeamsGivesBothThePoints() {
    HeatResult result =
        score(
            new Press(ANNA, 400), new Press(BEN, 250), new Press(CARLA, 250), new Press(DIRK, 300));

    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void aTeamGetsThePointsOnceEvenWithTwoFastest() {
    HeatResult result =
        score(
            new Press(ANNA, 230), new Press(BEN, 230), new Press(CARLA, 300), new Press(DIRK, 300));

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10));
  }

  @Test
  void aFalseStartOfTheFastestDoesNotCount() {
    HeatResult result =
        score(
            new Press(CARLA, -400),
            new Press(ANNA, 290),
            new Press(BEN, 310),
            new Press(DIRK, 330));

    assertThat(result.ranking().getFirst().player()).isEqualTo(ANNA);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10));
  }

  @Test
  void falseStartsAndMissingPressesGiveNobodyPoints() {
    HeatResult result = score(new Press(ANNA, 20), new Press(CARLA, -1500));

    assertThat(result.winners()).isEmpty();
    assertThat(result.points()).isEmpty();
  }

  @Test
  void theRankingListsTimesThenFalseStartsThenNoTime() {
    HeatResult result = score(new Press(ANNA, 312), new Press(CARLA, 241), new Press(BEN, -50));

    assertThat(result.ranking())
        .extracting(Ranked::player, Ranked::outcome, Ranked::millis, Ranked::winner)
        .containsExactly(
            tuple(CARLA, ReactionOutcome.TIME, 241, true),
            tuple(ANNA, ReactionOutcome.TIME, 312, false),
            tuple(BEN, ReactionOutcome.FALSE_START, null, false),
            tuple(DIRK, ReactionOutcome.NO_TIME, null, false));
    assertThat(result.points()).isEqualTo(Map.of(Team.BLUE, 10));
  }

  @Test
  void theLimitsOfAValidTime() {
    HeatResult result =
        score(
            new Press(ANNA, 99),
            new Press(BEN, 100),
            new Press(CARLA, 3000),
            new Press(DIRK, 3001));

    assertThat(result.ranking())
        .extracting(Ranked::player, Ranked::outcome)
        .containsExactly(
            tuple(BEN, ReactionOutcome.TIME),
            tuple(CARLA, ReactionOutcome.TIME),
            tuple(ANNA, ReactionOutcome.FALSE_START),
            tuple(DIRK, ReactionOutcome.NO_TIME));
  }
}
