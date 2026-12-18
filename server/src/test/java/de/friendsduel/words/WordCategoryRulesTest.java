package de.friendsduel.words;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.words.WordCategory.Letter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class WordCategoryRulesTest {

  @Test
  void bWith3EntriesIsPlayableButDWith2EntriesAndTheUnlistedFAreNot() {
    var category =
        categoryWith(
            "Stadt",
            List.of(letter("B", "Berlin", "Bonn", "Bremen"), letter("D", "Dresden", "Düren")));

    assertThat(WordCategoryRules.isPlayable(category, "B")).isTrue();
    assertThat(WordCategoryRules.isPlayable(category, "D")).isFalse();
    assertThat(WordCategoryRules.isPlayable(category, "F")).isFalse();
  }

  @Test
  void aCategoryWithoutANameIsInvalid() {
    var category = categoryWith("", List.of(letter("B", "Berlin", "Bonn", "Bremen")));

    assertThat(WordCategoryRules.violationsOf(category)).containsExactly("Der Name fehlt.");
  }

  @Test
  void aCategoryWithTheLetterQIsInvalid() {
    var category =
        categoryWith(
            "Stadt", List.of(letter("B", "Berlin", "Bonn", "Bremen"), letter("Q", "Quedlinburg")));

    assertThat(WordCategoryRules.violationsOf(category))
        .containsExactly(
            "Den Buchstaben Q gibt es nicht, erlaubt sind A bis Z ohne C, Q, X und Y.");
  }

  @Test
  void aCategoryWithTheDifficultyExtremIsInvalid() {
    var extreme = new Letter("B", "extrem", letter("B", "Berlin", "Bonn", "Bremen").entries());

    assertThat(WordCategoryRules.violationsOf(categoryWith("Stadt", List.of(extreme))))
        .containsExactly(
            "Die Schwierigkeit „extrem“ bei B gibt es nicht,"
                + " erlaubt sind leicht, mittel, schwer und zu wenig.");
  }

  @Test
  void aCategoryWithAtMost2EntriesPerLetterIsInvalid() {
    var category =
        categoryWith("Stadt", List.of(letter("B", "Berlin", "Bonn"), letter("D", "Dresden")));

    assertThat(WordCategoryRules.violationsOf(category))
        .containsExactly("Kein Buchstabe hat mindestens 3 Einträge.");
  }

  @Test
  void aCategoryWithTheLetterBTwiceIsInvalid() {
    var category =
        categoryWith(
            "Stadt", List.of(letter("B", "Berlin", "Bonn", "Bremen"), letter("B", "Bochum")));

    assertThat(WordCategoryRules.violationsOf(category))
        .containsExactly("Der Buchstabe B kommt mehrfach vor.");
  }

  @Test
  void aCategoryWithTheEntryParisUnderBIsInvalid() {
    var category = categoryWith("Stadt", List.of(letter("B", "Berlin", "Bonn", "Paris")));

    assertThat(WordCategoryRules.violationsOf(category))
        .containsExactly("„Paris“ unter B beginnt nicht mit B.");
  }

  @Test
  void aCategoryWithBonnAndBonnInLowerCaseUnderBIsInvalid() {
    var category = categoryWith("Stadt", List.of(letter("B", "Berlin", "Bonn", "bonn")));

    assertThat(WordCategoryRules.violationsOf(category))
        .containsExactly("„bonn“ unter B kommt schon als „Bonn“ vor.");
  }

  @Test
  void aCategoryWithAnEntryWithoutTextIsInvalid() {
    var category = categoryWith("Stadt", List.of(letter("B", "Berlin", "Bonn", "Bremen", " ")));

    assertThat(WordCategoryRules.violationsOf(category))
        .contains("Ein Eintrag unter B hat keinen Text.");
  }

  @Test
  void aCategoryWithAnEntryWithoutIdIsInvalid() {
    var withoutId = new WordEntry("", "Bochum", List.of(), false);
    var entries = new ArrayList<>(letter("B", "Berlin", "Bonn", "Bremen").entries());
    entries.add(withoutId);

    assertThat(
            WordCategoryRules.violationsOf(
                categoryWith("Stadt", List.of(new Letter("B", "leicht", entries)))))
        .containsExactly("„Bochum“ unter B hat keine Kennung.");
  }

  @Test
  void aCategoryWithoutIdIsInvalid() {
    var category =
        new WordCategory(
            " ", "klassiker", "Stadt", "Städte", List.of(letter("B", "Berlin", "Bonn", "Bremen")));

    assertThat(WordCategoryRules.violationsOf(category)).containsExactly("Die Kennung fehlt.");
  }

  @Test
  void theEntriesDieElbeUnderEAndOesterreichUnderOAreValid() {
    var category =
        categoryWith(
            "Stadt",
            List.of(
                letter("B", "Berlin", "Bonn", "Bremen"),
                letter("E", "Die Elbe"),
                letter("O", "Österreich")));

    assertThat(WordCategoryRules.violationsOf(category)).isEmpty();
  }

  @Test
  void aFormWithAnotherInitialThanItsLetterIsInvalid() {
    var niederlande = new WordEntry("n1", "Niederlande", List.of("Holland"), true);
    var entries = new ArrayList<>(letter("N", "Norwegen", "Nepal").entries());
    entries.add(niederlande);

    assertThat(
            WordCategoryRules.violationsOf(
                categoryWith("Land", List.of(new Letter("N", "schwer", entries)))))
        .containsExactly("„Holland“ unter N beginnt nicht mit N.");
  }

  private static WordCategory categoryWith(String name, List<Letter> letters) {
    return new WordCategory("slf-kl-stadt", "klassiker", name, "Städte", letters);
  }

  private static Letter letter(String letter, String... texts) {
    return new Letter(
        letter,
        "schwer",
        IntStream.range(0, texts.length)
            .mapToObj(index -> new WordEntry("e" + letter + index, texts[index], List.of(), false))
            .toList());
  }
}
