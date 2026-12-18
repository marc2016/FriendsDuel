package de.friendsduel.round.bluffgame;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import de.friendsduel.round.bluffgame.QuestionResult.AnswerResult;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Scores one question. A vote for the truth earns the voter's team the points for the truth, unless
 * the voter's bluff hit the truth before. A vote for a bluff earns each author of another team than
 * the voter's the points per fooled player. Removed players neither earn nor bring points.
 */
final class BluffScoring {

  private BluffScoring() {}

  static QuestionResult scored(
      List<BallotAnswer> ballot,
      List<PlayerVote> votes,
      Map<Nickname, Team> teamOf,
      Set<Nickname> removed,
      Set<Nickname> hitTruth,
      int pointsForTruth,
      int pointsPerFooled) {
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      points.put(team, 0);
    }
    List<AnswerResult> answers =
        ballot.stream()
            .map(answer -> {
              List<Nickname> voters =
                  votes.stream()
                      .filter(vote -> vote.choice() == answer.number())
                      .map(PlayerVote::player)
                      .filter(voter -> !removed.contains(voter) && teamOf.containsKey(voter))
                      .toList();
              int earned = 0;
              for (Nickname voter : voters) {
                Team voterTeam = teamOf.get(voter);
                if (answer.kind() == Kind.TRUTH && !hitTruth.contains(voter)) {
                  points.merge(voterTeam, pointsForTruth, Integer::sum);
                  earned += pointsForTruth;
                }
                if (answer.kind() == Kind.BLUFF) {
                  for (Nickname author : answer.authors()) {
                    Team authorTeam = teamOf.get(author);
                    if (!removed.contains(author)
                        && authorTeam != null
                        && authorTeam != voterTeam) {
                      points.merge(authorTeam, pointsPerFooled, Integer::sum);
                      earned += pointsPerFooled;
                    }
                  }
                }
              }
              return new AnswerResult(answer.number(), voters, earned);
            })
            .toList();
    return new QuestionResult(answers, Map.copyOf(points));
  }
}
