package de.friendsduel.round.taboo;

import static de.friendsduel.round.taboo.Cards.MEER;
import static de.friendsduel.round.taboo.Cards.STAUBSAUGER;
import static de.friendsduel.round.taboo.Cards.STRAND;
import static de.friendsduel.round.taboo.Cards.ZAHNBUERSTE;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class TabooWordsTest {

  @ParameterizedTest
  @CsvSource({
    "Kinder bauen dort Sandburgen, Sand",
    "Meeresrauschen, Meer",
    "Sonnenschirm, Sonne",
    "Sommerurlaub, Urlaub",
    "Hier wird gebadet, baden"
  })
  void aHintWithAForbiddenWordOrAPartOfOneIsRejectedNamingTheWord(String hint, String word) {
    assertThat(TabooWords.problemWith(hint, STRAND))
        .contains("Dein Hinweis enthält das verbotene Wort „" + word + "“.");
  }

  @ParameterizedTest
  @ValueSource(strings = {"Ostseestrände", "STRAND", "Strand-Korb"})
  void aHintWithTheTermOrAVariantIsRejectedWithoutNamingIt(String hint) {
    assertThat(TabooWords.problemWith(hint, STRAND)).contains("Dein Hinweis enthält den Begriff.");
  }

  @ParameterizedTest
  @ValueSource(strings = {"Es saugt", "Damit wird man Staub los", "Hausstaub"})
  void aHintWithAPartOfTheTermIsRejectedThoughThePartIsNotOnTheCard(String hint) {
    assertThat(TabooWords.problemWith(hint, STAUBSAUGER))
        .contains("Dein Hinweis enthält einen Teil des Begriffs.");
  }

  @Test
  void aSpelledOutUmlautCountsAsTheUmlaut() {
    assertThat(TabooWords.problemWith("Damit putzt man Zaehne", ZAHNBUERSTE))
        .contains("Dein Hinweis enthält das verbotene Wort „Zahn“.");
  }

  @Test
  void aHintWithoutForbiddenWordsMayBeSent() {
    assertThat(TabooWords.problemWith("Da liegt man im Liegestuhl am Wasser", STRAND)).isEmpty();
  }

  @Test
  void aShortFormCountsOnlyAsAWholeWord() {
    assertThat(TabooWords.problemWith("Man nimmt sie morgens und abends", ZAHNBUERSTE)).isEmpty();
  }

  @Test
  void aTermOfSeveralWordsCountsAsSequenceAndWrittenTogether() {
    var card = Cards.card("tab-pr-0001", "Tote Hose");

    assertThat(TabooWords.problemWith("Da ist tote hose", card)).isPresent();
    assertThat(TabooWords.problemWith("Totehose", card)).isPresent();
    assertThat(TabooWords.problemWith("Die Hose ist neu", card)).isEmpty();
  }

  @ParameterizedTest
  @ValueSource(strings = {"der Strand", "STRAND!", "Strände", "strände", "Straende"})
  void aGuessIsRightRegardlessOfCaseArticlePunctuationAndUmlauts(String guess) {
    assertThat(TabooWords.isRightGuess(guess, STRAND)).isTrue();
  }

  @Test
  void aLongTermAllowsATypo() {
    assertThat(TabooWords.isRightGuess("Zahnbürtse", ZAHNBUERSTE)).isTrue();
  }

  @Test
  void aShortTermAllowsNoTypo() {
    assertThat(TabooWords.isRightGuess("Mehr", MEER)).isFalse();
  }

  @Test
  void anotherWordIsNotRight() {
    assertThat(TabooWords.isRightGuess("Küste", STRAND)).isFalse();
  }
}
