package de.friendsduel.round.majoritygame;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.util.List;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(MajorityPhase.Answering.class),
  @JsonSubTypes.Type(MajorityPhase.Revealing.class),
  @JsonSubTypes.Type(MajorityPhase.Over.class)
})
sealed interface MajorityPhase {

  @JsonTypeName("answering")
  record Answering(TimeLimit timeLimit) implements MajorityPhase {}

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit, List<AnswerGroup> groups, QuestionScore score)
      implements MajorityPhase {}

  @JsonTypeName("over")
  record Over() implements MajorityPhase {}
}
