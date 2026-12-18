package de.friendsduel.round.musicquiz.deezer;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.music.Song;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

class MusicSnippetsTest {

  private final FakeDeezer deezer = FakeDeezer.start();
  private final MusicSnippets snippets =
      new MusicSnippets(new DeezerClient(deezer.url()), new ArtificialTime(), Runnable::run);

  @AfterEach
  void stopDeezer() {
    deezer.close();
  }

  private static Song song(Long trackId, String title, String artist) {
    return new Song(
        "mus-de-0001",
        "deutsch",
        title,
        artist,
        1983,
        "leicht",
        List.of(),
        List.of(),
        List.of(),
        trackId,
        "artist:\"" + artist + "\" track:\"" + title + "\"");
  }

  @Test
  void aKnownTrackWithAPreviewIsAvailable() {
    deezer.offering(new FakeDeezer.Track(1001, "99 Luftballons", "Nena", ""));

    assertThat(snippets.check(song(1001L, "99 Luftballons", "Nena")))
        .isEqualTo(new PreviewCheck.Available(1001));
  }

  @Test
  void aTrackDeezerDoesNotKnowIsMissing() {
    assertThat(snippets.check(song(1001L, "99 Luftballons", "Nena")))
        .isInstanceOf(PreviewCheck.Missing.class);
  }

  @Test
  void aFailingDeezerIsUnreachable() {
    deezer.fail();

    assertThat(snippets.check(song(1001L, "99 Luftballons", "Nena")))
        .isInstanceOf(PreviewCheck.Unreachable.class);
  }

  @Test
  void withoutATrackIdASearchFindsTheOriginalRecordingOfTheArtist() {
    deezer.offering(
        new FakeDeezer.Track(5, "99 Luftballons", "Karaoke Stars", ""),
        new FakeDeezer.Track(6, "99 Luftballons", "Nena", "(Live)"),
        new FakeDeezer.Track(7, "99 Luftballons", "Nena", ""));

    assertThat(snippets.check(song(null, "99 Luftballons", "Nena")))
        .isEqualTo(new PreviewCheck.Available(7));
  }

  @Test
  void aSearchWithoutTheMeantRecordingFindsNothing() {
    deezer.offering(new FakeDeezer.Track(5, "99 Luftballons", "Karaoke Stars", ""));

    assertThat(snippets.check(song(null, "99 Luftballons", "Nena")))
        .isInstanceOf(PreviewCheck.Missing.class);
  }

  @Test
  void aSnippetHoldsTheSecondsOfItsStageWithoutTagsAndTheCoverComesAsItIs() {
    deezer.offering(new FakeDeezer.Track(1001, "99 Luftballons", "Nena", ""));

    byte[] snippet = snippets.snippet(1001, 5).orElseThrow();

    assertThat(Mp3Cut.secondsOf(snippet)).isBetween(5.0, 5.03);
    assertThat(new String(snippet, java.nio.charset.StandardCharsets.ISO_8859_1))
        .doesNotContain("Fake Song");
    assertThat(snippets.cover(1001)).contains(FakeDeezer.COVER);
  }

  @Test
  void thePreviewIsLoadedOnceForAllStages() {
    deezer.offering(new FakeDeezer.Track(1001, "99 Luftballons", "Nena", ""));

    snippets.preload(List.of(1001L));
    snippets.snippet(1001, 2);
    snippets.snippet(1001, 5);
    snippets.snippet(1001, 30);

    assertThat(deezer.requests().stream().filter(request -> request.startsWith("/preview/")))
        .hasSize(1);
  }
}
