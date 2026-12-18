package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class QuestionCatalogAcceptanceTest {

  @Autowired private QuestionCatalog catalog;

  @Test
  void afterTheStartTheServerNamesThe8CategoriesOfTheStartQuestionsEachWithItsEnabledQuestions() {
    assertThat(catalog.categories())
        .extracting(CatalogCategory::name, CatalogCategory::selectableQuestions)
        .containsExactly(
            tuple("Essen & Trinken", 50),
            tuple("Feste & Feiern", 50),
            tuple("Unterwegs & Urlaub", 49),
            tuple("Zuhause & Familie", 50),
            tuple("Freizeit & Sport", 50),
            tuple("Arbeit & Schule", 50),
            tuple("Alltag & Leute", 50),
            tuple("IT & Nerdkram", 50));
  }

  @Test
  void aRoundTypePicks2ItQuestionsMarksOneAsAskedAndThenGetsItLastAmongAllItQuestions() {
    List<CatalogQuestion> picked = catalog.pick(Optional.of("it"), 2, Set.of());
    String asked = picked.getFirst().id();

    catalog.markAsked(asked);

    assertThat(picked).hasSize(2).allMatch(question -> question.category().equals("it"));
    assertThat(catalog.pick(Optional.of("it"), 50, Set.of()))
        .last()
        .extracting(CatalogQuestion::id)
        .isEqualTo(asked);
  }
}
