package de.friendsduel.round.undercover;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.util.Optional;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(UndercoverPhase.Reading.class),
  @JsonSubTypes.Type(UndercoverPhase.Clue.class),
  @JsonSubTypes.Type(UndercoverPhase.Voting.class),
  @JsonSubTypes.Type(UndercoverPhase.Suspense.class),
  @JsonSubTypes.Type(UndercoverPhase.Guessing.class),
  @JsonSubTypes.Type(UndercoverPhase.Revealing.class),
  @JsonSubTypes.Type(UndercoverPhase.Over.class)
})
sealed interface UndercoverPhase {

  /** The name the view gives this phase. */
  String name();

  default Optional<TimeLimit> limit() {
    return Optional.empty();
  }

  @JsonTypeName("reading")
  record Reading(TimeLimit timeLimit) implements UndercoverPhase {
    @Override
    public String name() {
      return "reading";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  /** Clue round {@code round} (from 0); {@code index} points into the order of the pass. */
  @JsonTypeName("clue")
  record Clue(int round, int index, TimeLimit timeLimit) implements UndercoverPhase {
    @Override
    public String name() {
      return "clue";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("voting")
  record Voting(TimeLimit timeLimit) implements UndercoverPhase {
    @Override
    public String name() {
      return "voting";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  /** The votes are uncovered one by one. */
  @JsonTypeName("suspense")
  record Suspense(TimeLimit timeLimit) implements UndercoverPhase {

    @Override
    public String name() {
      return "suspense";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("guessing")
  record Guessing(TimeLimit timeLimit) implements UndercoverPhase {
    @Override
    public String name() {
      return "guessing";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit) implements UndercoverPhase {
    @Override
    public String name() {
      return "revealing";
    }

    @Override
    public Optional<TimeLimit> limit() {
      return Optional.of(timeLimit);
    }
  }

  @JsonTypeName("over")
  record Over() implements UndercoverPhase {
    @Override
    public String name() {
      return "over";
    }
  }
}
