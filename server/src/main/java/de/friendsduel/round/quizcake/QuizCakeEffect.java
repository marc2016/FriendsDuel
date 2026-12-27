package de.friendsduel.round.quizcake;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({@JsonSubTypes.Type(QuizCakeEffect.QuizCakeRevealed.class)})
public sealed interface QuizCakeEffect {

  /**
   * @param wrong the teams that did not find the right answer
   */
  @JsonTypeName("revealed")
  record QuizCakeRevealed(Map<Team, Integer> points, @Nullable Team pieceFor, List<Team> wrong)
      implements QuizCakeEffect {}
}
