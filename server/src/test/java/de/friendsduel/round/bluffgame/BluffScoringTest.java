package de.friendsduel.round.bluffgame;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class BluffScoringTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Nickname, Team> TEAMS =
      Map.of(ANNA, Team.RED, BEN, Team.RED, CARLA, Team.BLUE, DIRK, Team.BLUE);

  private static final List<BallotAnswer> BALLOT =
      List.of(
          new BallotAnswer(1, "Klobürste", Kind.BLUFF, List.of(ANNA)),
          new BallotAnswer(2, "Saugglocke", Kind.TRUTH, List.of()),
          new BallotAnswer(3, "Ofenhaken", Kind.DECOY, List.of()),
          new BallotAnswer(4, "Sitzsack", Kind.BLUFF, List.of(BEN, CARLA)));

  private static QuestionResult scored(
      List<PlayerVote> votes, Set<Nickname> removed, Set<Nickname> hitTruth) {
    return BluffScoring.scored(BALLOT, votes, TEAMS, removed, hitTruth, 10, 5);
  }

  @Test
  void aVoteForTheTruthEarnsTheVotersTeamThePointsForTheTruth() {
    QuestionResult result =
        scored(List.of(new PlayerVote(BEN, 2), new PlayerVote(CARLA, 2)), Set.of(), Set.of());

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 10));
    assertThat(result.of(2).voters()).containsExactly(BEN, CARLA);
    assertThat(result.of(2).points()).isEqualTo(20);
  }

  @Test
  void whoseBluffHitTheTruthGetsNoPointsForTheTruth() {
    QuestionResult result = scored(List.of(new PlayerVote(BEN, 2)), Set.of(), Set.of(BEN));

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void fooledPlayersOfTheOtherTeamEarnTheAuthorPointsButOwnTeamMatesDoNot() {
    QuestionResult result =
        scored(
            List.of(new PlayerVote(CARLA, 1), new PlayerVote(DIRK, 1), new PlayerVote(BEN, 1)),
            Set.of(),
            Set.of());

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
    assertThat(result.of(1).points()).isEqualTo(10);
  }

  @Test
  void aMergedBluffCountsForEachAuthorAgainstVotersOfTheOtherTeam() {
    QuestionResult result =
        scored(List.of(new PlayerVote(ANNA, 4), new PlayerVote(DIRK, 4)), Set.of(), Set.of());

    // Carla (blue) fools Anna (red), Ben (red) fools Dirk (blue).
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 5, Team.BLUE, 5));
  }

  @Test
  void decoysAndMissingVotesBringNothing() {
    QuestionResult result = scored(List.of(new PlayerVote(ANNA, 3)), Set.of(), Set.of());

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(result.of(3).voters()).containsExactly(ANNA);
  }

  @Test
  void removedPlayersNeitherVoteNorEarnForTheirBluff() {
    QuestionResult result =
        scored(
            List.of(new PlayerVote(CARLA, 1), new PlayerVote(BEN, 2)), Set.of(ANNA, BEN), Set.of());

    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(result.of(2).voters()).isEmpty();
  }
}
