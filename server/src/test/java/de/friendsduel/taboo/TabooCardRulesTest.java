package de.friendsduel.taboo;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class TabooCardRulesTest {

  private static final List<ForbiddenWord> FIVE =
      List.of(
          new ForbiddenWord("Sand", List.of()),
          new ForbiddenWord("Meer", List.of("Meere")),
          new ForbiddenWord("Sonne", List.of()),
          new ForbiddenWord("Urlaub", List.of()),
          new ForbiddenWord("baden", List.of()));

  @Test
  void aCardWithTermVariantsFiveForbiddenWordsAndADifficultyIsValid() {
    assertThat(TabooCardRules.violationsOf(card("Strand", List.of("Strände"), FIVE, "leicht")))
        .isEmpty();
  }

  @Test
  void aCardWithFourForbiddenWordsIsInvalid() {
    assertThat(TabooCardRules.violationsOf(card("Strand", List.of(), FIVE.subList(0, 4), "leicht")))
        .containsExactly("Eine Karte braucht genau 5 verbotene Wörter, diese hat 4.");
  }

  @Test
  void aCardSavedBeforeCardsHadPartsOfTheTermHasNone() {
    assertThat(
            new TabooCard("tab-fr-0001", "freizeit", "Strand", List.of(), FIVE, null, "leicht")
                .termParts())
        .isEmpty();
  }

  @Test
  void aBlankPartOfTheTermIsInvalid() {
    assertThat(
            TabooCardRules.violationsOf(
                new TabooCard(
                    "tab-fr-0001", "freizeit", "Strand", List.of(), FIVE, List.of(" "), "leicht")))
        .containsExactly("Ein Wort ist leer.");
  }

  @Test
  void anUnknownDifficultyIsInvalid() {
    assertThat(TabooCardRules.violationsOf(card("Strand", List.of(), FIVE, "extrem")))
        .containsExactly(
            "Die Schwierigkeit „extrem“ gibt es nicht, erlaubt sind leicht, mittel und schwer.");
  }

  @Test
  void aForbiddenWordThatIsTheTermIsInvalid() {
    List<ForbiddenWord> withTerm =
        List.of(
            new ForbiddenWord("strand", List.of()),
            FIVE.get(1),
            FIVE.get(2),
            FIVE.get(3),
            FIVE.get(4));

    assertThat(TabooCardRules.violationsOf(card("Strand", List.of(), withTerm, "leicht")))
        .containsExactly("„strand“ gleicht „Strand“.");
  }

  @Test
  void aBlankTermIsInvalid() {
    assertThat(TabooCardRules.violationsOf(card(" ", List.of(), FIVE, "leicht")))
        .contains("Der Begriff fehlt.", "Ein Wort ist leer.");
  }

  private static TabooCard card(
      String term, List<String> variants, List<ForbiddenWord> forbidden, String difficulty) {
    return new TabooCard(
        "tab-fr-0001", "freizeit", term, variants, forbidden, List.of(), difficulty);
  }
}
