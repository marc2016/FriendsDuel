package de.friendsduel.round.majoritygame;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(MajorityPhase.Answering.class),
  @JsonSubTypes.Type(MajorityPhase.Suspense.class),
  @JsonSubTypes.Type(MajorityPhase.Revealing.class),
  @JsonSubTypes.Type(MajorityPhase.Over.class)
})
sealed interface MajorityPhase {

  @JsonTypeName("answering")
  record Answering(TimeLimit timeLimit) implements MajorityPhase {}

  /** The answers of all players are uncovered one by one. */
  @JsonTypeName("suspense")
  record Suspense(TimeLimit timeLimit) implements MajorityPhase {}

  @JsonTypeName("revealing")
  record Revealing(
      TimeLimit timeLimit,
      List<AnswerGroup> groups,
      Map<Team, List<Nickname>> participants,
      QuestionScore score,
      @Nullable Integer selectedGroup)
      implements MajorityPhase {

    Revealing selecting(int group) {
      return new Revealing(timeLimit, groups, participants, score, group);
    }

    boolean hasGroup(int group) {
      return groupNumbered(group).isPresent();
    }

    String nameOf(int group) {
      return groupNumbered(group).orElseThrow().name();
    }

    private Optional<AnswerGroup> groupNumbered(int group) {
      return groups.stream().filter(candidate -> candidate.number() == group).findFirst();
    }

    Revealing regrouped(List<AnswerGroup> merged, QuestionScore rescored) {
      return new Revealing(timeLimit, merged, participants, rescored, null);
    }

    Revealing withoutSelection() {
      return new Revealing(timeLimit, groups, participants, score, null);
    }
  }

  @JsonTypeName("over")
  record Over() implements MajorityPhase {}
}
