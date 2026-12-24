package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.picturewhispers.WhisperPhase.Choosing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Over;
import de.friendsduel.round.picturewhispers.WhisperPhase.Passing;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

// The state of a round: the chains stay on the server, only viewFor decides what a device sees of
// them. The chain at an index belongs to the player at that index of the circle.
record PictureWhispers(
    PictureWhispersSettings settings,
    Map<Team, List<Nickname>> teams,
    List<Nickname> circle,
    List<Nickname> left,
    List<WhisperChain> chains,
    WhisperPhase phase) {

  private static final int MOST_STEPS = 5;

  PictureWhispers {
    teams = Map.copyOf(teams);
    circle = List.copyOf(circle);
    left = List.copyOf(left);
    chains = List.copyOf(chains);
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

  boolean hasLeft(String player) {
    return left.contains(new Nickname(player));
  }

  boolean awaitsNobody() {
    return switch (phase) {
      case Choosing choosing ->
          circle.stream().noneMatch(player -> !left.contains(player) && choosing.awaits(player));
      case Passing passing -> passing.tasks().stream().allMatch(WhisperTask::done);
      case Over over -> false;
    };
  }

  PictureWhispers without(Nickname player) {
    List<Nickname> more = new ArrayList<>(left);
    more.add(player);
    WhisperPhase remaining = phase instanceof Passing passing ? passing.without(player) : phase;
    return new PictureWhispers(settings, teams, circle, more, chains, remaining);
  }

  PictureWhispers withStepsOf(Passing passing) {
    List<WhisperChain> longer = new ArrayList<>(chains);
    for (WhisperTask task : passing.tasks()) {
      longer.set(task.chain(), chains.get(task.chain()).with(task.draft()));
    }
    return with(longer);
  }

  PictureWhispers with(List<WhisperChain> changed) {
    return new PictureWhispers(settings, teams, circle, left, changed, phase);
  }

  PictureWhispers in(WhisperPhase changed) {
    return new PictureWhispers(settings, teams, circle, left, chains, changed);
  }
}
