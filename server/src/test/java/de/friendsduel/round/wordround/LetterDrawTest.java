package de.friendsduel.round.wordround;

import static de.friendsduel.round.wordround.TestCategories.category;
import static de.friendsduel.round.wordround.TestCategories.letter;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import java.util.List;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;

class LetterDrawTest {

  @Test
  void wIsNotDrawnWhenTheWordListOfLandHasFewerThan3EntriesForW() {
    List<WordCategory> categories =
        List.of(
            category(
                "slf-kl-stadt",
                "Stadt",
                letter("B", "Berlin", "Bonn", "Bremen"),
                letter("W", "Wien", "Weimar", "Wiesbaden")),
            category(
                "slf-kl-land",
                "Land",
                letter("B", "Belgien", "Brasilien", "Bulgarien"),
                letter("W", "Wales")));

    assertThat(LetterDraw.drawn(categories, 5, 1)).containsExactly("B");
  }

  @Test
  void aRoundOf3TurnsGets3DifferentLettersNoneOfThemCQXOrY() {
    List<WordCategory> categories =
        List.of(category("slf-kl-stadt", "Stadt", everyLetterOfTheAlphabet()));

    List<String> letters = LetterDraw.drawn(categories, 3, 1);

    assertThat(letters).hasSize(3).doesNotHaveDuplicates().doesNotContain("C", "Q", "X", "Y");
  }

  @Test
  void theSameSeedDrawsTheSameLettersAndDifferentSeedsDrawDifferentOnes() {
    List<WordCategory> categories =
        List.of(category("slf-kl-stadt", "Stadt", everyLetterOfTheAlphabet()));

    assertThat(LetterDraw.drawn(categories, 3, 7)).isEqualTo(LetterDraw.drawn(categories, 3, 7));
    assertThat(
            LongStream.rangeClosed(1, 10).mapToObj(seed -> LetterDraw.drawn(categories, 3, seed)))
        .doesNotHaveDuplicates();
  }

  @Test
  void withoutCategoriesNoLetterIsDrawn() {
    assertThat(LetterDraw.drawn(List.of(), 3, 1)).isEmpty();
  }

  private static Letter[] everyLetterOfTheAlphabet() {
    return "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        .chars()
        .mapToObj(initial -> String.valueOf((char) initial))
        .map(initial -> letter(initial, initial + "a", initial + "b", initial + "c"))
        .toArray(Letter[]::new);
  }
}
