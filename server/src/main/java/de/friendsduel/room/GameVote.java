package de.friendsduel.room;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.SplittableRandom;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The vote of the players for the games of the evening. Once closed it keeps the games that won, in
 * the order they come on the playlist; it stays with the room during the evening, so that the lobby
 * afterwards knows which entries came from the vote.
 */
public record GameVote(
    GameChoice rules,
    List<PlaylistEntry> candidates,
    List<Ballot> ballots,
    Instant startedAt,
    long seed,
    @Nullable Instant closedAt,
    List<String> winners) {

  private static final long VOTE_SALT = 0x5EED_0F_707EL;

  static GameVote opened(GameChoice rules, List<PlaylistEntry> candidates, Instant now, long seed) {
    return new GameVote(rules, List.copyOf(candidates), List.of(), now, seed, null, List.of());
  }

  public Instant endsAt() {
    return startedAt.plus(Duration.ofSeconds(rules.seconds()));
  }

  public boolean isClosed() {
    return closedAt != null;
  }

  public int votesFor(String game) {
    return (int)
        ballots.stream().flatMap(ballot -> ballot.games().stream()).filter(game::equals).count();
  }

  public Optional<Ballot> ballotOf(Nickname player) {
    return ballots.stream().filter(ballot -> ballot.player().equals(player)).findFirst();
  }

  boolean isDone(Nickname player) {
    return ballotOf(player).filter(Ballot::done).isPresent();
  }

  GameVote withBallot(Nickname player, List<String> games, boolean done) {
    if (isClosed()) {
      throw new RejectionException("Die Abstimmung ist schon vorbei.");
    }
    if (games == null) {
      throw new RejectionException("Diese Stimmen verstehe ich nicht.");
    }
    if (games.size() > rules.votesPerPlayer()) {
      throw new RejectionException(
          rules.votesPerPlayer() == 1
              ? "Du hast nur eine Stimme."
              : "Du hast nur %d Stimmen.".formatted(rules.votesPerPlayer()));
    }
    if (!games.stream().allMatch(this::isCandidate)) {
      throw new RejectionException("Dieses Spiel steht nicht zur Wahl.");
    }
    return withBallots(
        Stream.concat(
                withoutBallotOf(player).ballots().stream(),
                Stream.of(new Ballot(player, List.copyOf(games), done)))
            .toList());
  }

  GameVote withoutBallotOf(Nickname player) {
    return withBallots(ballots.stream().filter(ballot -> !ballot.player().equals(player)).toList());
  }

  GameVote closedAt(Instant now) {
    return new GameVote(rules, candidates, ballots, startedAt, seed, now, gamesThatWin());
  }

  List<PlaylistEntry> entriesOfTheWinners() {
    return winners.stream()
        .map(game ->
            candidates.stream()
                .filter(candidate -> candidate.roundType().equals(game))
                .findFirst()
                .orElseThrow())
        .toList();
  }

  private boolean isCandidate(@Nullable String game) {
    return candidates.stream().anyMatch(candidate -> candidate.roundType().equals(game));
  }

  // Chance comes from the seed drawn when the vote was opened. Shuffled first, equal numbers of
  // votes stand in random order, which decides a tie. Without any vote, chance picks the games.
  private List<String> gamesThatWin() {
    var chance = new SplittableRandom(seed ^ VOTE_SALT);
    var shuffled = new ArrayList<>(candidates.stream().map(PlaylistEntry::roundType).toList());
    Collections.shuffle(shuffled, Random.from(chance));
    List<String> votedFor = shuffled.stream().filter(game -> votesFor(game) > 0).toList();
    if (votedFor.isEmpty()) {
      return shuffled.stream().limit(rules.games()).toList();
    }
    if (rules.method() == VoteMethod.LOTTERY) {
      return drawn(votedFor, chance);
    }
    return votedFor.stream()
        .sorted(Comparator.comparingInt(this::votesFor).reversed())
        .limit(rules.method() == VoteMethod.WISH ? votedFor.size() : rules.games())
        .toList();
  }

  // A game drawn leaves the pot with all its tickets.
  private List<String> drawn(List<String> votedFor, SplittableRandom chance) {
    var tickets =
        new ArrayList<>(
            votedFor.stream()
                .flatMap(game -> Collections.nCopies(votesFor(game), game).stream())
                .toList());
    var drawn = new ArrayList<String>();
    while (drawn.size() < rules.games() && !tickets.isEmpty()) {
      String game = tickets.get(chance.nextInt(tickets.size()));
      drawn.add(game);
      tickets.removeAll(List.of(game));
    }
    return List.copyOf(drawn);
  }

  private GameVote withBallots(List<Ballot> changed) {
    return new GameVote(rules, candidates, changed, startedAt, seed, closedAt, winners);
  }
}
