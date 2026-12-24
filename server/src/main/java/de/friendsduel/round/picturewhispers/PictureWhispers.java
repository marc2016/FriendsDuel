package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.picturewhispers.WhisperPhase.Choosing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Over;
import de.friendsduel.round.picturewhispers.WhisperPhase.Passing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Result;
import de.friendsduel.round.picturewhispers.WhisperPhase.Showing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Voting;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

// The state of a round: the chains stay on the server, only viewFor decides what a device sees of
// them. The chain at an index belongs to the player at that index of the circle.
record PictureWhispers(
    PictureWhispersSettings settings,
    Map<Team, List<Nickname>> teams,
    List<Nickname> circle,
    List<Nickname> left,
    List<WhisperChain> chains,
    List<WhisperVote> votes,
    WhisperPhase phase) {

  private static final int MOST_STEPS = 5;

  PictureWhispers {
    teams = Map.copyOf(teams);
    circle = List.copyOf(circle);
    left = List.copyOf(left);
    chains = List.copyOf(chains);
    votes = List.copyOf(votes);
  }

  int passCount() {
    return Math.min(MOST_STEPS, circle.size()) - 1;
  }

  // In every pass a chain goes one player further round the circle, so nobody has two tasks and
  // nobody meets a chain twice.
  List<WhisperTask> tasksOfPass(int number) {
    List<WhisperTask> tasks = new ArrayList<>();
    for (int place = 0; place < circle.size(); place++) {
      Nickname player = circle.get(place);
      if (!left.contains(player)) {
        int chain = Math.floorMod(place - number, circle.size());
        tasks.add(new WhisperTask(chain, chains.get(chain).emptyNextStepOf(player), false));
      }
    }
    return tasks;
  }

  Team teamOf(Nickname player) {
    return teams.getOrDefault(Team.RED, List.of()).contains(player) ? Team.RED : Team.BLUE;
  }

  boolean hasLeft(String player) {
    return left.contains(new Nickname(player));
  }

  boolean awaitsNobody() {
    return switch (phase) {
      case Choosing choosing -> circle.stream().noneMatch(player -> mayChooseIn(choosing, player));
      case Passing passing -> passing.tasks().stream().allMatch(WhisperTask::done);
      case Showing showing -> false;
      case Voting voting -> circle.stream().noneMatch(player -> mayVoteIn(voting.chain(), player));
      case Result result -> false;
      case Over over -> false;
    };
  }

  PictureWhispers without(Nickname player) {
    List<Nickname> more = new ArrayList<>(left);
    more.add(player);
    WhisperPhase remaining = phase instanceof Passing passing ? passing.without(player) : phase;
    return new PictureWhispers(settings, teams, circle, more, chains, votes, remaining);
  }

  PictureWhispers withStepsOf(Passing passing) {
    List<WhisperChain> longer = new ArrayList<>(chains);
    for (WhisperTask task : passing.tasks()) {
      longer.set(task.chain(), chains.get(task.chain()).with(task.draft()));
    }
    return with(longer);
  }

  PictureWhispers with(List<WhisperChain> changed) {
    return new PictureWhispers(settings, teams, circle, left, changed, votes, phase);
  }

  PictureWhispers with(WhisperVote vote) {
    List<WhisperVote> more = new ArrayList<>(votes);
    more.add(vote);
    return new PictureWhispers(settings, teams, circle, left, chains, more, phase);
  }

  Optional<Integer> voteOf(Nickname player, int chain) {
    return votes.stream()
        .filter(vote -> vote.chain() == chain && vote.voter().equals(player))
        .map(WhisperVote::step)
        .findFirst();
  }

  int votesFor(int chain, int step) {
    return (int)
        votes.stream().filter(vote -> vote.chain() == chain && vote.step() == step).count();
  }

  boolean mayChooseIn(Choosing choosing, Nickname player) {
    return !left.contains(player) && choosing.awaits(player);
  }

  boolean mayVoteIn(int chain, Nickname player) {
    return circle.contains(player)
        && !left.contains(player)
        && voteOf(player, chain).isEmpty()
        && chains.get(chain).hasStepToVoteForBy(player);
  }

  PictureWhispers in(WhisperPhase changed) {
    return new PictureWhispers(settings, teams, circle, left, chains, votes, changed);
  }
}
