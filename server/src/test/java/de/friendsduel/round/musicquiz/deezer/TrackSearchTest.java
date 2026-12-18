package de.friendsduel.round.musicquiz.deezer;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.music.Song;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class TrackSearchTest {

  private static final Song TAKE_ON_ME = song("Take On Me", "a-ha");

  private static Song song(String title, String artist) {
    return new Song(
        "mus-test",
        "achtziger",
        title,
        artist,
        1985,
        "leicht",
        List.of(),
        List.of(),
        List.of(),
        null,
        "artist:\"" + artist + "\" track:\"" + title + "\"");
  }

  private static DeezerClient.SearchHit hit(long id, String title, String version, String artist) {
    String full = version.isEmpty() ? title : title + " " + version;
    return new DeezerClient.SearchHit(
        new DeezerTrack(id, full, artist, "https://preview/" + id, null), title, version);
  }

  private static Optional<Long> meant(Song song, DeezerClient.SearchHit... hits) {
    return TrackSearch.meantAmong(List.of(hits), song).map(DeezerTrack::id);
  }

  @Test
  void searchesWithTheStoredQueryAndThenWithArtistAndTitle() {
    assertThat(TrackSearch.queriesFor(TAKE_ON_ME))
        .containsExactly("artist:\"a-ha\" track:\"Take On Me\"", "a-ha Take On Me");
  }

  @Test
  void theOriginalBeatsAnUnpluggedVersionFoundFirst() {
    assertThat(
            meant(
                TAKE_ON_ME,
                hit(1, "Take On Me", "(MTV Unplugged)", "a-ha"),
                hit(2, "Take On Me", "(2017 Acoustic)", "a-ha"),
                hit(3, "Take on Me", "", "a-ha")))
        .contains(3L);
  }

  @Test
  void aVersionNamedOnlyInTheTitleCountsAsWell() {
    Song skandal = song("Skandal im Sperrbezirk", "Spider Murphy Gang");
    assertThat(
            meant(
                skandal,
                new DeezerClient.SearchHit(
                    new DeezerTrack(
                        1,
                        "Skandal im Sperrbezirk (Live in der Olympiahalle München)",
                        "Spider Murphy Gang",
                        "https://preview/1",
                        null),
                    "Skandal im Sperrbezirk (Live in der Olympiahalle München)",
                    "")))
        .isEmpty();
  }

  @Test
  void aRemasterOrRadioMixIsTakenWhenThereIsNoPlainOriginal() {
    assertThat(
            meant(
                song("Back for Good", "Take That"),
                hit(1, "Back for Good", "(Radio Mix)", "Take That")))
        .contains(1L);
    assertThat(
            meant(
                song("Angie", "The Rolling Stones"),
                hit(1, "Angie", "(Live)", "The Rolling Stones"),
                hit(2, "Angie", "(Remastered 2009)", "The Rolling Stones")))
        .contains(2L);
  }

  @Test
  void otherLanguagesChristmasVersionsAndCoversByOthersAreLeftOut() {
    assertThat(
            meant(
                song("Mickey", "Toni Basil"), hit(1, "Mickey", "(Spanish Version)", "Toni Basil")))
        .isEmpty();
    assertThat(
            meant(
                song("It Must Have Been Love", "Roxette"),
                hit(1, "It Must Have Been Love", "(Christmas for the Broken Hearted)", "Roxette")))
        .isEmpty();
    assertThat(meant(TAKE_ON_ME, hit(1, "Take On Me", "", "Karaoke Stars"))).isEmpty();
  }

  @Test
  void aGuestInTheTitleIsNoOtherVersion() {
    assertThat(
            meant(
                song("Titanium", "David Guetta feat. Sia"),
                hit(1, "Titanium (feat. Sia)", "", "David Guetta")))
        .contains(1L);
  }
}
