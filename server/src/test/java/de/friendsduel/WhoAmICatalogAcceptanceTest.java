package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.whoami.WhoAmICatalog;
import de.friendsduel.whoami.WhoAmIPack;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class WhoAmICatalogAcceptanceTest {

  @Autowired private WhoAmICatalog catalog;

  @Test
  void afterTheStartTheCatalogHoldsTheReviewedTermsIn5Packs() {
    assertThat(catalog.packs())
        .extracting(WhoAmIPack::name, WhoAmIPack::selectableTerms)
        .containsExactly(
            tuple("Promis & Stars", 214),
            tuple("Köpfe der Geschichte", 140),
            tuple("Figuren aus Film, Buch & Märchen", 199),
            tuple("Tierreich", 190),
            tuple("Dinge des Alltags", 287));
  }
}
