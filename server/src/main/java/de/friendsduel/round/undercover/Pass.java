package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.undercover.WordPair;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * One pass: a word pair from handing out the words to the reveal.
 *
 * @param number counts from 0
 * @param order who gives clues in which order, fixed at the start of the pass
 * @param clues the clues of each clue round so far
 * @param points the points of the pass per team once revealed
 */
record Pass(
    int number,
    WordPair pair,
    Nickname spy,
    List<Nickname> order,
    List<List<GivenClue>> clues,
    List<Vote> votes,
    boolean unmasked,
    @Nullable Guess guess,
    boolean withoutPoints,
    @Nullable Map<Team, Integer> points) {

  static Pass of(int number, WordPair pair, Nickname spy, List<Nickname> order) {
    return new Pass(number, pair, spy, order, List.of(), List.of(), false, null, false, null);
  }

  String wordOf(Nickname player) {
    return player.equals(spy) ? pair.undercover() : pair.civilian();
  }

  Pass withClue(int round, GivenClue clue) {
    List<List<GivenClue>> all = new ArrayList<>(clues);
    while (all.size() <= round) {
      all.add(List.of());
    }
    all.set(round, Stream.concat(all.get(round).stream(), Stream.of(clue)).toList());
    return new Pass(
        number, pair, spy, order, List.copyOf(all), votes, unmasked, guess, withoutPoints, points);
  }

  Pass withVote(Vote vote) {
    return withVotes(Stream.concat(votes.stream(), Stream.of(vote)).toList());
  }

  Pass withVotes(List<Vote> newVotes) {
    return new Pass(
        number, pair, spy, order, clues, newVotes, unmasked, guess, withoutPoints, points);
  }

  Pass unmasking() {
    return new Pass(number, pair, spy, order, clues, votes, true, guess, withoutPoints, points);
  }

  Pass withGuess(Guess newGuess) {
    return new Pass(
        number, pair, spy, order, clues, votes, unmasked, newGuess, withoutPoints, points);
  }

  Pass revealed(boolean noPoints, Map<Team, Integer> scored) {
    return new Pass(number, pair, spy, order, clues, votes, unmasked, guess, noPoints, scored);
  }

  Optional<Vote> voteOf(Nickname voter) {
    return votes.stream().filter(vote -> vote.voter().equals(voter)).findFirst();
  }

  boolean spyWins() {
    return !unmasked || (guess != null && guess.counts());
  }
}
