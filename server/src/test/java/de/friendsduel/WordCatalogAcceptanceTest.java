package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.words.WordCatalog;
import de.friendsduel.words.WordPack;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class WordCatalogAcceptanceTest {

  @Autowired private WordCatalog catalog;

  @Test
  void afterTheStartTheCatalogHoldsTheReviewedWordCategoriesIn4Packs() {
    assertThat(catalog.packs())
        .extracting(WordPack::name, WordPack::selectableCategories)
        .containsExactly(
            tuple("Klassiker", 10),
            tuple("Essen & Trinken", 8),
            tuple("Alltag & Zuhause", 12),
            tuple("Freizeit & Kultur", 11));
  }
}
