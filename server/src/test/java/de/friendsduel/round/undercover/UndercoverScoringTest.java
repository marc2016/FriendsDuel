package de.friendsduel.round.undercover;

import static de.friendsduel.round.undercover.VoteCountTest.ANNA;
import static de.friendsduel.round.undercover.VoteCountTest.BEN;
import static de.friendsduel.round.undercover.VoteCountTest.CARLA;
import static de.friendsduel.round.undercover.VoteCountTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class UndercoverScoringTest {

  private static final Nickname EMIL = new Nickname("Emil");
  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final List<Vote> ALL_FOR_CARLA =
      List.of(new Vote(ANNA, CARLA), new Vote(BEN, CARLA), new Vote(DIRK, CARLA));

  @Test
  void whenTheSpySurvivesHisTeamGetsThePoints() {
    assertThat(UndercoverScoring.pointsOf(CARLA, FOUR, List.of(), true, 20))
        .isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
  }

  @Test
  void whenTheSpyIsUnmaskedAndGuessesWrongEveryTeamScoresByItsRightVotes() {
    assertThat(UndercoverScoring.pointsOf(CARLA, FOUR, ALL_FOR_CARLA, false, 20))
        .isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 20));
  }

  @Test
  void onlyPartOfATeamVotingRightGivesAShareRoundedHalfUp() {
    Map<Team, List<Nickname>> five =
        Map.of(Team.RED, List.of(ANNA, BEN, EMIL), Team.BLUE, List.of(CARLA, DIRK));
    List<Vote> votes =
        List.of(
            new Vote(ANNA, CARLA),
            new Vote(BEN, CARLA),
            new Vote(DIRK, CARLA),
            new Vote(EMIL, DIRK));

    assertThat(UndercoverScoring.pointsOf(CARLA, five, votes, false, 20))
        .isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 20));
  }

  @Test
  void aTeamWithoutPlayersOfTheMajorityGetsNothing() {
    Map<Team, List<Nickname>> spyAlone =
        Map.of(Team.RED, List.of(ANNA, BEN, DIRK), Team.BLUE, List.of(CARLA));

    assertThat(UndercoverScoring.pointsOf(CARLA, spyAlone, ALL_FOR_CARLA, false, 20))
        .isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 0));
  }

  @Test
  void halfAPointIsRoundedUp() {
    Map<Team, List<Nickname>> teams =
        Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));

    assertThat(UndercoverScoring.pointsOf(CARLA, teams, List.of(new Vote(ANNA, CARLA)), false, 5))
        .containsEntry(Team.RED, 3);
  }
}
