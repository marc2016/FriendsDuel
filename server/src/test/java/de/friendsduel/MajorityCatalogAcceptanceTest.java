package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.majority.MajorityCatalog;
import de.friendsduel.majority.MajorityPack;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MajorityCatalogAcceptanceTest {

  @Autowired private MajorityCatalog catalog;

  @Test
  void afterTheStartTheCatalogHoldsTheReviewedMajorityQuestionsIn4PacksExceptThoseSwitchedOff() {
    assertThat(catalog.packs())
        .extracting(MajorityPack::name, MajorityPack::selectableQuestions)
        .containsExactly(
            tuple("Alltag & Zuhause", 147),
            tuple("Essen, Trinken & Feiern", 145),
            tuple("Freizeit, Sport & Unterwegs", 147),
            tuple("Medien, Kindheit & Popkultur", 145));
  }
}
