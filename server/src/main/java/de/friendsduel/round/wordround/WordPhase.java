package de.friendsduel.round.wordround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(WordPhase.Writing.class),
  @JsonSubTypes.Type(WordPhase.Checking.class),
  @JsonSubTypes.Type(WordPhase.Showing.class),
  @JsonSubTypes.Type(WordPhase.Over.class)
})
sealed interface WordPhase {

  sealed interface Revealed extends WordPhase {

    List<Cell> cells();

    List<Challenge> challenges();

    default Optional<Challenge> challengeOf(int cell) {
      return challenges().stream().filter(challenge -> challenge.cell() == cell).findFirst();
    }
  }

  @JsonTypeName("writing")
  record Writing(TimeLimit timeLimit, @Nullable Nickname stoppedBy) implements WordPhase {

    private static final Duration AFTER_STOPP = Duration.ofSeconds(10);

    Writing stoppedBy(Nickname player, Instant at) {
      Instant tenSecondsLater = at.plus(AFTER_STOPP);
      Instant end = tenSecondsLater.isBefore(timeLimit.end()) ? tenSecondsLater : timeLimit.end();
      return new Writing(new TimeLimit(timeLimit.start(), end), player);
    }
  }

  @JsonTypeName("checking")
  record Checking(
      TimeLimit timeLimit, List<Cell> cells, List<Challenge> challenges, Set<Nickname> done)
      implements Revealed {

    Checking challenging(int cell, Vote vote) {
      return new Checking(
          timeLimit,
          cells.stream()
              .map(other -> other.number() == cell ? other.checked(CheckStatus.CHALLENGED) : other)
              .toList(),
          Stream.concat(challenges.stream(), Stream.of(new Challenge(cell, List.of(vote))))
              .toList(),
          done);
    }

    Checking voting(int cell, Vote vote) {
      return new Checking(
          timeLimit,
          cells,
          challenges.stream()
              .map(challenge -> challenge.cell() == cell ? challenge.with(vote) : challenge)
              .toList(),
          done);
    }

    Checking withCells(List<Cell> checked) {
      return new Checking(timeLimit, checked, challenges, done);
    }

    Checking doneBy(Nickname player) {
      return new Checking(
          timeLimit,
          cells,
          challenges,
          Stream.concat(done.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()));
    }

    Checking without(Nickname player) {
      List<Challenge> open =
          challenges.stream()
              .map(challenge -> challenge.withoutVoteOf(player))
              .filter(challenge -> !challenge.votes().isEmpty())
              .toList();
      List<Cell> remaining =
          cells.stream()
              .filter(cell -> !cell.player().equals(player))
              .map(cell -> withoutAbandonedChallenge(cell, open))
              .toList();
      return new Checking(
          timeLimit,
          remaining,
          open.stream()
              .filter(challenge ->
                  remaining.stream().anyMatch(cell -> cell.number() == challenge.cell()))
              .toList(),
          done.stream()
              .filter(other -> !other.equals(player))
              .collect(Collectors.toUnmodifiableSet()));
    }

    private static Cell withoutAbandonedChallenge(Cell cell, List<Challenge> open) {
      boolean abandoned =
          cell.status() == CheckStatus.CHALLENGED
              && open.stream().noneMatch(challenge -> challenge.cell() == cell.number());
      return abandoned ? cell.checked(CheckStatus.UNKNOWN) : cell;
    }

    boolean isOver(List<Nickname> participants) {
      return done.containsAll(participants)
          && cells.stream().noneMatch(cell -> cell.status() == CheckStatus.CHALLENGED);
    }

    Optional<Cell> cellNumbered(int number) {
      return cells.stream().filter(cell -> cell.number() == number).findFirst();
    }
  }

  @JsonTypeName("showing")
  record Showing(
      TimeLimit timeLimit,
      List<Cell> cells,
      List<Challenge> challenges,
      Map<Team, Integer> turnPoints)
      implements Revealed {}

  @JsonTypeName("over")
  record Over() implements WordPhase {}
}
