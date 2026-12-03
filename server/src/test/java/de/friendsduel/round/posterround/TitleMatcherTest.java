package de.friendsduel.round.posterround;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class TitleMatcherTest {

  @Test
  void aTitleTypedInSmallLettersWithoutArticleAndAccentIsRight() {
    assertThat(
            TitleMatcher.matches(
                "fabelhafte welt der amelie",
                "Die fabelhafte Welt der Amélie",
                "Le Fabuleux Destin d'Amélie Poulain"))
        .isTrue();
  }

  @Test
  void aTitleWithUmlautsWrittenOutAndOtherPunctuationIsRight() {
    assertThat(
            TitleMatcher.matches(
                "Herr der Ringe - die Gefaehrten",
                "Der Herr der Ringe: Die Gefährten",
                "The Lord of the Rings: The Fellowship of the Ring"))
        .isTrue();
  }

  @Test
  void theOriginalTitleIsRight() {
    assertThat(
            TitleMatcher.matches(
                "Back to the Future", "Zurück in die Zukunft", "Back to the Future"))
        .isTrue();
  }

  @Test
  void aSmallTypingMistakeIsRight() {
    assertThat(TitleMatcher.matches("Titanik", "Titanic", "Titanic")).isTrue();
  }

  @Test
  void theMainTitleBeforeTheSubtitleIsRight() {
    assertThat(
            TitleMatcher.matches(
                "Fluch der Karibik",
                "Fluch der Karibik: Am Ende der Welt",
                "Pirates of the Caribbean: At World's End"))
        .isTrue();
  }

  @Test
  void aShortTitleMustBeTypedExactly() {
    assertThat(TitleMatcher.matches("Alias", "Alien", "Alien")).isFalse();
  }

  @Test
  void anotherMovieIsWrong() {
    assertThat(TitleMatcher.matches("Der Pate 2", "Der Pate", "The Godfather")).isFalse();
  }

  @Test
  void theMainTitleBeforeADashIsRightWithoutItsAccent() {
    assertThat(TitleMatcher.matches("Leon", "Léon – Der Profi", "The Professional")).isTrue();
  }

  @Test
  void anEnglishTitleWithoutItsLeadingArticleIsRight() {
    assertThat(TitleMatcher.matches("Matrix", "The Matrix", "The Matrix")).isTrue();
    assertThat(TitleMatcher.matches("Social Network", "The Social Network", "The Social Network"))
        .isTrue();
  }

  @Test
  void aTitleWrittenTogetherOrApartIsRight() {
    assertThat(TitleMatcher.matches("Starwars", "Star Wars", "Star Wars")).isTrue();
    assertThat(TitleMatcher.matches("Ted2", "Ted 2", "Ted 2")).isTrue();
  }

  @ParameterizedTest
  @CsvSource({
    "Rocky, Rocky, true",
    "Rocki, Rocky, false",
    "Avatat, Avatar, true",
    "Avatst, Avatar, false",
    "Inceptiom, Inception, true",
    "Imceptiom, Inception, false",
    "Casablamca, Casablanca, true",
    "Casablamka, Casablanca, true",
    "Cssablamka, Casablanca, false"
  })
  void underSixLettersNoMistakeUnderTenOneAndFromTenOnTwoMistakesAreAllowed(
      String typed, String title, boolean right) {
    assertThat(TitleMatcher.matches(typed, title, title)).isEqualTo(right);
  }
}
