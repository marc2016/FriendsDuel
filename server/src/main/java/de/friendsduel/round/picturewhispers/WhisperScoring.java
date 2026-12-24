package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Scores the votes of the whole round. A vote counts only for a step of the other team, and the
 * votes of the smaller team as if it were as large as the larger one at the start of the round.
 */
final class WhisperScoring {

  private WhisperScoring() {}

  static Map<Team, Integer> pointsOf(PictureWhispers round) {
    Map<Team, Integer> votes = new EnumMap<>(Team.class);
    for (WhisperVote vote : round.votes()) {
      Team votedFor =
          round.teamOf(round.chains().get(vote.chain()).steps().get(vote.step() - 1).player());
      if (votedFor != round.teamOf(vote.voter())) {
        votes.merge(votedFor, 1, Integer::sum);
      }
    }
    int red = sizeOf(Team.RED, round);
    int blue = sizeOf(Team.BLUE, round);
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    votes.forEach((team, count) -> {
      int voters = team == Team.RED ? blue : red;
      int scaled = count * round.settings().pointsPerVote() * Math.max(red, blue);
      points.put(team, (2 * scaled + voters) / (2 * voters));
    });
    return points;
  }

  private static int sizeOf(Team team, PictureWhispers round) {
    return round.teams().getOrDefault(team, List.of()).size();
  }
}
