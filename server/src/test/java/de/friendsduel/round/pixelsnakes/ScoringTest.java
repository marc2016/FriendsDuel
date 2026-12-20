package de.friendsduel.round.pixelsnakes;

import static de.friendsduel.round.pixelsnakes.StepTest.ANNA;
import static de.friendsduel.round.pixelsnakes.StepTest.BEN;
import static de.friendsduel.round.pixelsnakes.StepTest.CARLA;
import static de.friendsduel.round.pixelsnakes.StepTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ScoringTest {

  private static final PixelSnakesSettings SETTINGS = new PixelSnakesSettings(120, 20, 5);

  private static Snake ofLength(Nickname player, int length) {
    List<Integer> cells = new ArrayList<>();
    for (int cell = 0; cell < length; cell++) {
      cells.add(cell);
    }
    return new Snake(player, cells, Direction.RIGHT, List.of(), 0, 0, 0);
  }

  private static Map<Nickname, Team> players(Nickname... blue) {
    Map<Nickname, Team> players = new LinkedHashMap<>();
    players.put(ANNA, Team.RED);
    players.put(BEN, Team.RED);
    for (Nickname player : blue) {
      players.put(player, Team.BLUE);
    }
    return players;
  }

  @Test
  void theLongerTeamOnAverageWinsAndTheLongestSnakeBringsTheBonus() {
    HeatResult result =
        Scoring.score(
            List.of(ofLength(ANNA, 12), ofLength(BEN, 4), ofLength(CARLA, 7), ofLength(DIRK, 6)),
            players(CARLA, DIRK),
            SETTINGS);

    assertThat(result.averages()).isEqualTo(Map.of(Team.RED, 8.0, Team.BLUE, 6.5));
    assertThat(result.winners()).containsExactly(Team.RED);
    assertThat(result.longest()).containsExactly("Anna");
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 25, Team.BLUE, 0));
    assertThat(result.lengths().getFirst().nickname()).isEqualTo("Anna");
  }

  @Test
  void theAverageIsFairForTeamsOfDifferentSize() {
    HeatResult result =
        Scoring.score(
            List.of(ofLength(ANNA, 6), ofLength(BEN, 6), ofLength(CARLA, 7)),
            players(CARLA),
            SETTINGS);

    assertThat(result.winners()).containsExactly(Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 25));
  }

  @Test
  void aTieGivesBothTeamsThePointsAndLongestOfBothTeamsBothTheBonus() {
    HeatResult result =
        Scoring.score(
            List.of(ofLength(ANNA, 8), ofLength(BEN, 4), ofLength(CARLA, 8), ofLength(DIRK, 4)),
            players(CARLA, DIRK),
            SETTINGS);

    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 25, Team.BLUE, 25));
  }

  @Test
  void aWaitingSnakeCountsThreeAndATeamWithoutPlayersLoses() {
    Snake waiting = new Snake(ANNA, List.of(), Direction.RIGHT, List.of(), 0, 0, 5);

    HeatResult result =
        Scoring.score(
            List.of(waiting, ofLength(BEN, 5)), players(), new PixelSnakesSettings(60, 20, 0));

    assertThat(result.lengths()).extracting(HeatResult.SnakeLength::length).containsExactly(5, 3);
    assertThat(result.winners()).containsExactly(Team.RED);
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 0));
  }
}
