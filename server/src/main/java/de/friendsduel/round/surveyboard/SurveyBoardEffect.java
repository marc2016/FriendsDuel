package de.friendsduel.round.surveyboard;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardBuzzed.class),
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardRevealed.class),
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardStruck.class),
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardPotWon.class),
  @JsonSubTypes.Type(SurveyBoardEffect.SurveyBoardAnswerAccepted.class)
})
public sealed interface SurveyBoardEffect {

  @JsonTypeName("buzzed")
  record SurveyBoardBuzzed(String player) implements SurveyBoardEffect {}

  @JsonTypeName("revealed")
  record SurveyBoardRevealed(int position, boolean scored) implements SurveyBoardEffect {}

  @JsonTypeName("struck")
  record SurveyBoardStruck(Team team, int count) implements SurveyBoardEffect {}

  @JsonTypeName("potWon")
  record SurveyBoardPotWon(Team team, int pot) implements SurveyBoardEffect {}

  @JsonTypeName("answerAccepted")
  record SurveyBoardAnswerAccepted(String player, int position) implements SurveyBoardEffect {}
}
