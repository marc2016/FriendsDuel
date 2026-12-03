package de.friendsduel.round.surveyboard;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardBuzzed.class),
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardRevealed.class)
})
public sealed interface SurveyBoardEffect {

  @JsonTypeName("buzzed")
  record SurveyBoardBuzzed(String player) implements SurveyBoardEffect {}

  @JsonTypeName("revealed")
  record SurveyBoardRevealed(int position) implements SurveyBoardEffect {}
}
