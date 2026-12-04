package de.friendsduel.round.surveyboard;

import static de.friendsduel.round.surveyboard.MorningQuestion.BOARD;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.round.surveyboard.AnswerMatcher.AlreadyRevealed;
import de.friendsduel.round.surveyboard.AnswerMatcher.Hit;
import de.friendsduel.round.surveyboard.AnswerMatcher.NoMatch;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class AnswerMatcherTest {

  @Test
  void synonymWithArticleIsRecognized() {
    assertThat(AnswerMatcher.match("die Schlummertaste", BOARD, List.of())).isEqualTo(new Hit(1));
  }

  @ParameterizedTest
  @ValueSource(strings = {"ZAEHNE-PUTZEN!", "zähneputzen"})
  void upperCaseUmlautsPunctuationAndWritingTogetherAreRecognized(String typed) {
    assertThat(AnswerMatcher.match(typed, BOARD, List.of())).isEqualTo(new Hit(5));
  }

  @ParameterizedTest
  @ValueSource(strings = {"aufshandyschauen", "Aufs Handyschauen"})
  void answerWrittenTogetherOrApartIsRecognized(String typed) {
    assertThat(AnswerMatcher.match(typed, BOARD, List.of())).isEqualTo(new Hit(4));
  }

  @Test
  void smallTypoIsRecognized() {
    assertThat(AnswerMatcher.match("Kafee kochen", BOARD, List.of())).isEqualTo(new Hit(3));
  }

  @Test
  void typoInAShortWordIsNotRecognized() {
    assertThat(AnswerMatcher.match("Klu", BOARD, List.of())).isEqualTo(new NoMatch());
  }

  @ParameterizedTest
  @CsvSource({
    "Hendy, false",
    "Dusxhe, true",
    "Dusxhr, false",
    "Tolette, true",
    "Tolete, false",
    "Kafee kocen, true",
    "Kafe kocen, false"
  })
  void wordsUnder6LettersAllowNoTypoUnder10LettersOneAndLongerOnesTwo(
      String typed, boolean recognized) {
    assertThat(AnswerMatcher.match(typed, BOARD, List.of()) instanceof Hit).isEqualTo(recognized);
  }

  @Test
  void answerWithinASentenceIsRecognized() {
    assertThat(AnswerMatcher.match("ich trinke erst mal Kaffee", BOARD, List.of()))
        .isEqualTo(new Hit(3));
  }

  @Test
  void inputThatFitsTwoAnswersEquallyWellIsNotRecognized() {
    List<CatalogAnswer> breakfast =
        List.of(
            new CatalogAnswer("a1", "Brötchen", 40, List.of("Brot", "Semmel")),
            new CatalogAnswer("a2", "Toast", 30, List.of("Brot", "Toastbrot")));

    assertThat(AnswerMatcher.match("Brot", breakfast, List.of())).isEqualTo(new NoMatch());
  }

  @Test
  void answerOnARevealedSlotIsRecognizedAsAlreadyRevealed() {
    assertThat(AnswerMatcher.match("Kaffee", BOARD, List.of(1, 3)))
        .isEqualTo(new AlreadyRevealed(3));
  }
}
