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
  void afterTheStartTheCatalogHoldsTheReviewedTermsIn5PacksExceptThoseSwitchedOff() {
    assertThat(catalog.packs())
        .extracting(WhoAmIPack::name, WhoAmIPack::selectableTerms)
        .containsExactly(
            tuple("Promis & Stars", 297),
            tuple("Köpfe der Geschichte", 169),
            tuple("Figuren aus Film, Buch & Märchen", 325),
            tuple("Tierreich", 230),
            tuple("Dinge des Alltags", 352));
  }
}
