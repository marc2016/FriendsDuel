package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WhoAmIScoringTest {

  private static final WhoAmISettings DEFAULTS =
      new WhoAmISettings(null, null, 5, 60, 20, 15, 5, 3);

  @Test
  void aRightGuessAfter2QuestionsUsedBrings5Plus3Times3Points() {
    assertThat(WhoAmIScoring.pointsFor(DEFAULTS, 2)).isEqualTo(14);
  }

  @Test
  void redWith14And0Gets7AndBlueWith20And5And0Gets8() {
    assertThat(
            WhoAmIScoring.teamPoints(
                Map.of(Team.RED, List.of(14, 0), Team.BLUE, List.of(20, 5, 0))))
        .isEqualTo(Map.of(Team.RED, 7, Team.BLUE, 8));
  }

  @Test
  void aTeamWithoutPlayersGets0() {
    assertThat(WhoAmIScoring.teamPoints(Map.of(Team.RED, List.of(14), Team.BLUE, List.of())))
        .isEqualTo(Map.of(Team.RED, 14, Team.BLUE, 0));
  }

  @Test
  void halfAPointIsRoundedUp() {
    assertThat(WhoAmIScoring.teamPoints(Map.of(Team.RED, List.of(14, 1), Team.BLUE, List.of(5))))
        .isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 5));
  }
}
