package de.friendsduel.round.wordround;

import static de.friendsduel.round.wordround.TestCategories.letter;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordEntry;
import java.util.List;
import org.junit.jupiter.api.Test;

class WordMatcherTest {

  private static final Letter LAND_B =
      letter("B", "Belgien", "Brasilien", "Bulgarien", "Bolivien", "Bosnien");
  private static final Letter STADT_B =
      letter("B", "Berlin", "Bonn", "Bremen", "Bochum", "Braunschweig", "Bergen");

  @Test
  void berlinInSmallLettersStandsInTheListAsBerlin() {
    assertThat(WordMatcher.entryOf("berlin", STADT_B.entries()))
        .map(WordEntry::text)
        .contains("Berlin");
  }

  @Test
  void frankfurtStandsInTheListAsAFormOfFrankfurtAmMain() {
    Letter stadtF =
        new Letter(
            "F",
            "leicht",
            List.of(
                new WordEntry("slf-kl-stadt-0132", "Frankfurt am Main", List.of("Frankfurt"), true),
                new WordEntry("slf-kl-stadt-0141", "Frankfurt (Oder)", List.of(), false)));

    assertThat(WordMatcher.entryOf("frankfurt", stadtF.entries()))
        .map(WordEntry::id)
        .contains("slf-kl-stadt-0132");
  }

  @Test
  void brasileinWithTwoLettersSwappedStandsInTheListAsBrasilien() {
    assertThat(WordMatcher.entryOf("Brasilein", LAND_B.entries()))
        .map(WordEntry::text)
        .contains("Brasilien");
  }

  @Test
  void brauschwiegWithTwoTyposStandsInTheListAsBraunschweigOf12Letters() {
    assertThat(WordMatcher.entryOf("Brauschwieg", STADT_B.entries()))
        .map(WordEntry::text)
        .contains("Braunschweig");
  }

  @Test
  void bermenOneTypoFromBothBremenAndBergenIsNotRecognized() {
    assertThat(WordMatcher.entryOf("Bermen", STADT_B.entries())).isEmpty();
  }

  @Test
  void unknownAnswersShareAGroupOnlyWhenTheyAreTheSameAfterNormalizing() {
    Letter flussB = letter("B", "Bode", "Bober", "Brahmaputra");

    assertThat(WordMatcher.groupOf("Bever", flussB.entries()))
        .isEqualTo(WordMatcher.groupOf("die BEVER!", flussB.entries()))
        .isNotEqualTo(WordMatcher.groupOf("Bevor", flussB.entries()));
  }

  @Test
  void brasileinCountsAsTheSameAnswerAsBrasilien() {
    assertThat(WordMatcher.groupOf("Brasilein", LAND_B.entries()))
        .isEqualTo(WordMatcher.groupOf("Brasilien", LAND_B.entries()));
  }
}
