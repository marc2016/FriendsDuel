package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

final class ChallengeVote {

  private ChallengeVote() {}

  static Optional<CheckStatus> outcome(List<Vote> votes, Set<Nickname> eligible, boolean timeIsUp) {
    boolean everyoneVoted =
        votes.stream().map(Vote::voter).collect(Collectors.toSet()).containsAll(eligible);
    if (!everyoneVoted && !timeIsUp) {
      return Optional.empty();
    }
    long valid = votes.stream().filter(Vote::valid).count();
    long invalid = votes.size() - valid;
    return Optional.of(invalid > valid ? CheckStatus.REJECTED : CheckStatus.ACCEPTED);
  }
}
