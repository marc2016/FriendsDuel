package de.friendsduel.round.musicquiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class SongAnswerMatcherTest {

  private static QuizSong song(
      String title, String artist, List<String> titles, List<String> artists) {
    return new QuizSong("x", 1, title, artist, 1983, titles, artists, List.of());
  }

  private static final QuizSong LUFTBALLONS =
      song("99 Luftballons", "Nena", List.of("Neunundneunzig Luftballons"), List.of());

  @Test
  void anotherTitleOfTheCatalogCountsWhateverTheCase() {
    assertThat(
            SongAnswerMatcher.matches(
                "neunundneunzig luftballons", LUFTBALLONS, MusicQuizAnswers.TITLE))
        .isTrue();
  }

  @Test
  void additionsInBracketsCountOnBothSides() {
    QuizSong sweetDreams =
        song("Sweet Dreams (Are Made of This)", "Eurythmics", List.of(), List.of());

    assertThat(SongAnswerMatcher.matches("Sweet Dreams", sweetDreams, MusicQuizAnswers.TITLE))
        .isTrue();
    assertThat(
            SongAnswerMatcher.matches(
                "Sweet Dreams (Remastered)", sweetDreams, MusicQuizAnswers.TITLE))
        .isTrue();
    assertThat(
            SongAnswerMatcher.matches(
                "Sweet Dreams - Radio Edit", sweetDreams, MusicQuizAnswers.TITLE))
        .isTrue();
  }

  @Test
  void aFeaturedArtistMayBeLeftOut() {
    QuizSong crazyInLove = song("Crazy in Love", "Beyoncé feat. Jay-Z", List.of(), List.of());

    assertThat(SongAnswerMatcher.matches("Beyonce", crazyInLove, MusicQuizAnswers.TITLE_OR_ARTIST))
        .isTrue();
  }

  @Test
  void aSmallTypoCountsInALongTitle() {
    QuizSong rhapsody = song("Bohemian Rhapsody", "Queen", List.of(), List.of());

    assertThat(SongAnswerMatcher.matches("Bohemian Rapsody", rhapsody, MusicQuizAnswers.TITLE))
        .isTrue();
  }

  @Test
  void aShortTitleAsksForTheExactSpelling() {
    QuizSong kiss = song("Kiss", "Prince", List.of(), List.of());

    assertThat(SongAnswerMatcher.matches("Kids", kiss, MusicQuizAnswers.TITLE)).isFalse();
    assertThat(SongAnswerMatcher.matches("kiss", kiss, MusicQuizAnswers.TITLE)).isTrue();
  }

  @Test
  void theArtistCountsOnlyWhenTheEntrySaysSo() {
    assertThat(SongAnswerMatcher.matches("Nena", LUFTBALLONS, MusicQuizAnswers.TITLE)).isFalse();
    assertThat(SongAnswerMatcher.matches("Nena", LUFTBALLONS, MusicQuizAnswers.TITLE_OR_ARTIST))
        .isTrue();
  }

  @Test
  void onePartOfADuoCountsOnlyWhenTheCatalogNamesIt() {
    QuizSong bridge = song("Bridge over Troubled Water", "Simon & Garfunkel", List.of(), List.of());
    QuizSong named =
        song("Bridge over Troubled Water", "Simon & Garfunkel", List.of(), List.of("Garfunkel"));

    assertThat(SongAnswerMatcher.matches("Simon", bridge, MusicQuizAnswers.TITLE_OR_ARTIST))
        .isFalse();
    assertThat(SongAnswerMatcher.matches("Garfunkel", named, MusicQuizAnswers.TITLE_OR_ARTIST))
        .isTrue();
  }

  @Test
  void aConfusionIsWrong() {
    assertThat(SongAnswerMatcher.matches("Nur geträumt", LUFTBALLONS, MusicQuizAnswers.TITLE))
        .isFalse();
  }

  @Test
  void bracketsAloneAreNoAnswer() {
    assertThat(SongAnswerMatcher.matches("(Remastered)", LUFTBALLONS, MusicQuizAnswers.TITLE))
        .isFalse();
  }
}
