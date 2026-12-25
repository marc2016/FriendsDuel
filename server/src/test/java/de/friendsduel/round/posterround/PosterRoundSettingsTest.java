package de.friendsduel.round.posterround;

import static de.friendsduel.round.posterround.PosterMovies.DECADE;
import static de.friendsduel.round.posterround.PosterMovies.GENRE;
import static de.friendsduel.round.posterround.PosterMovies.POPULAR;
import static de.friendsduel.round.posterround.PosterReveal.BOTH;
import static de.friendsduel.round.posterround.PosterReveal.PIXELS;
import static de.friendsduel.round.posterround.PosterReveal.TILES;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class PosterRoundSettingsTest {

  @Test
  void rejectsElevenPosters() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                11, PIXELS, 30, true, 20, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Eine Runde hat 1 bis 10 Plakate.");
  }

  @Test
  void rejectsFiveSecondsUntilSharp() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 5, true, 0, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bis das Plakat scharf ist, vergehen 10 bis 90 Sekunden.");
  }

  @Test
  void rejectsNinetyOneSecondsUntilSharp() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 91, true, 20, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bis das Plakat scharf ist, vergehen 10 bis 90 Sekunden.");
  }

  @Test
  void rejectsHelpAfterFortySecondsWhenThePosterIsSharpAfterThirty() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 40, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Hilfe kann nicht nach dem Scharfwerden kommen.");
  }

  @Test
  void rejectsHelpBeforeTheStartOfThePoster() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, -1, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Hilfe kann frühestens ab Sekunde 0 kommen.");
  }

  @Test
  void rejectsSevenTitlesAsHelp() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 7, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Hilfe zeigt 2 bis 6 Titel.");
  }

  @Test
  void rejectsASingleTitleAsHelp() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 1, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Hilfe zeigt 2 bis 6 Titel.");
  }

  @Test
  void rejectsMoviesOfADecadeWithoutADecade() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, DECADE, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte wähle ein Jahrzehnt.");
  }

  @ParameterizedTest
  @ValueSource(ints = {1950, 1985, 2030})
  void rejectsADecadeThatIsNotOffered(int decade) {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, DECADE, decade, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Es gibt nur die Jahrzehnte von den 1960ern bis zu den 2020ern.");
  }

  @Test
  void rejectsMoviesOfAGenreWithoutAGenre() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, GENRE, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte wähle ein Genre.");
  }

  @Test
  void rejectsSettingsWithoutAWayToRevealThePoster() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, null, 30, true, 20, 4, POPULAR, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte wähle, wie sich das Plakat aufdeckt.");
  }

  @Test
  void rejectsSettingsWithoutAChoiceOfMovies() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, PIXELS, 30, true, 20, 4, null, null, null, PosterSource.TMDB))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte wähle, aus welchen Filmen die Plakate kommen.");
  }

  @Test
  void acceptsTheLimitsOfEverySetting() {
    assertThatNoException()
        .isThrownBy(() -> {
          new PosterRoundSettings(1, TILES, 10, true, 0, 2, DECADE, 1960, null, PosterSource.TMDB);
          new PosterRoundSettings(
              10, BOTH, 90, false, 90, 6, DECADE, 2020, null, PosterSource.TMDB);
          new PosterRoundSettings(
              5, PIXELS, 30, true, 30, 4, GENRE, null, PosterGenre.HORROR, PosterSource.TMDB);
        });
  }

  @Test
  void rejectsAGenreWithoutAnyPosterOfOurOwn() {
    assertThatThrownBy(() ->
            new PosterRoundSettings(
                5, TILES, 30, true, 20, 4, GENRE, null, PosterGenre.WAR, PosterSource.OWN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu diesem Genre gibt es keine eigenen Plakate.");
  }

  @Test
  void anEntrySavedBeforeThereWasAChoiceOfTheSourceKeepsItsPostersFromTmdb() {
    var saved = new PosterRoundSettings(5, TILES, 30, true, 20, 4, POPULAR, null, null, null);

    assertThat(saved.source()).isEqualTo(PosterSource.TMDB);
  }
}
