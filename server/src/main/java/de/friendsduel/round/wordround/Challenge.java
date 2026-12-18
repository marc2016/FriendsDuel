package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;
import java.util.List;
import java.util.stream.Stream;

record Challenge(int cell, List<Vote> votes) {

  Challenge with(Vote vote) {
    return new Challenge(cell, Stream.concat(votes.stream(), Stream.of(vote)).toList());
  }

  Challenge withoutVoteOf(Nickname player) {
    return new Challenge(
        cell, votes.stream().filter(vote -> !vote.voter().equals(player)).toList());
  }

  boolean hasVoteOf(Nickname player) {
    return votes.stream().anyMatch(vote -> vote.voter().equals(player));
  }

  int countOf(boolean valid) {
    return (int) votes.stream().filter(vote -> vote.valid() == valid).count();
  }
}
