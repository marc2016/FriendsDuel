package de.friendsduel.catalog;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class QuestionCatalogAcceptanceTest {

  @Autowired private QuestionCatalog catalog;

  @Test
  void afterTheStartTheServerNamesThe8CategoriesOfTheStartQuestionsEachWith50() {
    assertThat(catalog.categories())
        .extracting(CatalogCategory::name, CatalogCategory::selectableQuestions)
        .containsExactly(
            tuple("Essen & Trinken", 50),
            tuple("Feste & Feiern", 50),
            tuple("Unterwegs & Urlaub", 50),
            tuple("Zuhause & Familie", 50),
            tuple("Freizeit & Sport", 50),
            tuple("Arbeit & Schule", 50),
            tuple("Alltag & Leute", 50),
            tuple("IT & Nerdkram", 50));
  }
}
