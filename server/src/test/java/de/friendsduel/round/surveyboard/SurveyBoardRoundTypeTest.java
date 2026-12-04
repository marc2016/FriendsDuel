package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;

class SurveyBoardRoundTypeTest {

  private final CatalogWithCategories catalog =
      new CatalogWithCategories(
          List.of(
              new CatalogCategory("essen-trinken", "Essen & Trinken", 50),
              new CatalogCategory("it", "IT & Nerdkram", 50)));
  private final ArtificialTime time = new ArtificialTime();
  private final SurveyBoardRoundType surveyBoard = new SurveyBoardRoundType(catalog, time);

  @Test
  void newEntryStartsWith3QuestionsFromTheWholeCatalogAllAnswersTheUsualTimeLimitsAndStealing() {
    SurveyBoardSettings defaults = surveyBoard.defaultSettings();

    assertThat(defaults)
        .isEqualTo(new SurveyBoardSettings(3, null, null, null, 15, 25, 40, 60, true));
    surveyBoard.checkSettings(defaults);
  }

  @Test
  void categoryTheCatalogDoesNotKnowIsRejected() {
    assertThatThrownBy(() ->
            surveyBoard.checkSettings(
                new SurveyBoardSettings(3, "kochen", null, null, 15, 25, 40, 60, true)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Kategorie gibt es im Fragenkatalog nicht.");
  }

  @Test
  void categoryWhoseNameDoesNotMatchTheNameInTheCatalogIsRejected() {
    assertThatThrownBy(() ->
            surveyBoard.checkSettings(
                new SurveyBoardSettings(3, "it", "Essen & Trinken", null, 15, 25, 40, 60, true)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Kategorie gibt es nicht.");
  }

  @Test
  void categoriesAreReadFromTheCatalogAtMostOnceAMinute() {
    surveyBoard.settingsChoices();
    time.advanceBy(Duration.ofSeconds(59));
    surveyBoard.settingsChoices();
    assertThat(catalog.categoryReads).isEqualTo(1);

    time.advanceBy(Duration.ofSeconds(1));
    surveyBoard.settingsChoices();

    assertThat(catalog.categoryReads).isEqualTo(2);
  }

  private static final class CatalogWithCategories implements QuestionCatalog {

    private final List<CatalogCategory> categories;
    private int categoryReads;

    CatalogWithCategories(List<CatalogCategory> categories) {
      this.categories = categories;
    }

    @Override
    public List<CatalogCategory> categories() {
      categoryReads++;
      return categories;
    }

    @Override
    public List<CatalogQuestion> pick(Optional<String> category, int count, Set<String> excluded) {
      return List.of();
    }

    @Override
    public void markAsked(String questionId) {}
  }
}
