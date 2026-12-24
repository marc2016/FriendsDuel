package de.friendsduel.round.picturewhispers;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(WhisperPhase.Choosing.class),
  @JsonSubTypes.Type(WhisperPhase.Passing.class),
  @JsonSubTypes.Type(WhisperPhase.Showing.class),
  @JsonSubTypes.Type(WhisperPhase.Voting.class),
  @JsonSubTypes.Type(WhisperPhase.Result.class),
  @JsonSubTypes.Type(WhisperPhase.Over.class)
})
sealed interface WhisperPhase {

  @JsonTypeName("choosing")
  record Choosing(TimeLimit timeLimit, List<WhisperOffer> offers) implements WhisperPhase {

    public Choosing {
      offers = List.copyOf(offers);
    }

    boolean awaits(Nickname player) {
      return offerOf(player).filter(offer -> offer.chosen() == null).isPresent();
    }

    List<String> playersDone() {
      return offers.stream()
          .filter(offer -> offer.chosen() != null)
          .map(offer -> offer.player().value())
          .toList();
    }

    Optional<WhisperOffer> offerOf(Nickname player) {
      return offers.stream().filter(offer -> offer.player().equals(player)).findFirst();
    }

    Choosing withChoice(Nickname player, int number) {
      return new Choosing(
          timeLimit,
          offers.stream()
              .map(offer -> offer.player().equals(player) ? offer.withChoice(number) : offer)
              .toList());
    }
  }

  @JsonTypeName("passing")
  record Passing(int number, TimeLimit timeLimit, List<WhisperTask> tasks) implements WhisperPhase {

    public Passing {
      tasks = List.copyOf(tasks);
    }

    Optional<WhisperTask> taskOf(Nickname player) {
      return tasks.stream().filter(task -> task.draft().player().equals(player)).findFirst();
    }

    // The task an input is meant for; empty if it came too late or is for another kind of task.
    Optional<WhisperTask> openTaskFor(Nickname player, RoundAction action, RoundInput input) {
      return taskOf(player)
          .filter(task -> !task.done())
          .filter(task -> task.draft().takes(action))
          .filter(task -> Objects.equals(input.choice(), number));
    }

    Passing without(Nickname player) {
      return new Passing(
          number,
          timeLimit,
          tasks.stream().filter(task -> !task.draft().player().equals(player)).toList());
    }

    List<String> playersDone() {
      return tasks.stream()
          .filter(WhisperTask::done)
          .map(task -> task.draft().player().value())
          .toList();
    }

    Passing withTaskOfChain(WhisperTask changed) {
      return new Passing(
          number,
          timeLimit,
          tasks.stream().map(task -> task.chain() == changed.chain() ? changed : task).toList());
    }
  }

  // The chain with this index with its first steps; the next one appears at a moment without a
  // clock.
  @JsonTypeName("showing")
  record Showing(int chain, int steps, Instant nextAt) implements WhisperPhase {}

  @JsonTypeName("voting")
  record Voting(int chain, TimeLimit timeLimit) implements WhisperPhase {}

  @JsonTypeName("result")
  record Result(int chain, TimeLimit timeLimit) implements WhisperPhase {}

  @JsonTypeName("over")
  record Over() implements WhisperPhase {}
}
