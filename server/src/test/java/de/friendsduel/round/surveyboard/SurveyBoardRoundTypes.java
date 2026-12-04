package de.friendsduel.round.surveyboard;

import de.friendsduel.ArtificialTime;
import de.friendsduel.round.RoundType;

public final class SurveyBoardRoundTypes {

  public static RoundType<?, ?> offeringTheMorningQuestion() {
    PlannedCatalog catalog = new PlannedCatalog();
    catalog.offers(MorningQuestion.QUESTION);
    return new SurveyBoardRoundType(catalog, new ArtificialTime());
  }

  private SurveyBoardRoundTypes() {}
}
