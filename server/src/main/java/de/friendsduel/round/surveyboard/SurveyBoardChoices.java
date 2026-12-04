package de.friendsduel.round.surveyboard;

import java.util.List;

public record SurveyBoardChoices(List<SurveyBoardCategory> categories) {

  public record SurveyBoardCategory(String id, String name) {}
}
