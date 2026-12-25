package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import de.friendsduel.round.posterround.PosterReveal;
import de.friendsduel.round.posterround.own.OwnPosters;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Clock;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class PosterImagesTest {

  private static final PosterImage STAGE_TWO =
      new PosterImage(603, "/poster-603.jpg", PosterReveal.PIXELS, 2, 42);

  private final FakeTmdb tmdb = FakeTmdb.start();
  private final PosterImages images =
      new PosterImages(
          new TmdbClient(
              TestSiteSettings.withTmdbApiKey("test-key"), tmdb.apiUrl(), tmdb.imageUrl()),
          new OwnPosters(Clock.systemUTC()),
          Runnable::run);

  @AfterEach
  void stopTmdb() {
    tmdb.close();
  }

  @Test
  void drawsTheStageFromTheTextlessPosterOfTheMovie() throws IOException {
    tmdb.offerPosters(603, List.of(new FakeTmdb.Poster("/textless-603.jpg", null, 5.0)));

    BufferedImage drawn =
        ImageIO.read(new ByteArrayInputStream(images.jpegOf(STAGE_TWO).orElseThrow()));

    assertThat(drawn.getWidth()).isEqualTo(500);
    assertThat(drawn.getHeight()).isEqualTo(750);
    assertThat(tmdb.imageRequests()).containsExactly("/t/p/w500/textless-603.jpg");
  }

  @Test
  void withoutATextlessPosterDrawsFromThePosterOfTheMovieList() {
    images.jpegOf(STAGE_TWO);

    assertThat(tmdb.imageRequests()).containsExactly("/t/p/w500/poster-603.jpg");
  }

  @Test
  void whileTmdbIsUnreachableThereIsNoImageAndTheLogSaysSoWithoutTheAddress(CapturedOutput log) {
    tmdb.switchTo(FakeTmdb.Mode.UNREACHABLE);

    assertThat(images.jpegOf(STAGE_TWO)).isEmpty();
    assertThat(log).contains("TMDB is unreachable").doesNotContain(tmdb.imageUrl());
  }

  @Test
  void whenTheListOfPostersFailsDrawsFromThePosterOfTheMovieList() {
    tmdb.failImageLists();

    assertThat(images.jpegOf(STAGE_TWO)).isPresent();
    assertThat(tmdb.imageRequests()).containsExactly("/t/p/w500/poster-603.jpg");
  }

  @Test
  void aPosterThatCannotBeReadGivesNoImage() {
    tmdb.offerUnreadablePoster("/poster-603.jpg");

    assertThat(images.jpegOf(STAGE_TWO)).isEmpty();
  }

  @Test
  void loadsTheOriginalOnlyOnceForAllStagesOfAPoster() {
    images.jpegOf(STAGE_TWO);
    images.jpegOf(new PosterImage(603, "/poster-603.jpg", PosterReveal.PIXELS, 3, 42));

    assertThat(tmdb.imagesQueries()).hasSize(1);
    assertThat(tmdb.imageRequests()).hasSize(1);
  }

  @Test
  void drawsEachStageOnlyOnce() {
    byte[] first = images.jpegOf(STAGE_TWO).orElseThrow();

    assertThat(images.jpegOf(STAGE_TWO).orElseThrow()).isSameAs(first);
  }

  @Test
  void preloadsTheOriginalsOfARoundSoTheFirstStageNeedsNoMoreRequests() {
    images.preload(
        List.of(STAGE_TWO, new PosterImage(604, "/poster-604.jpg", PosterReveal.PIXELS, 0, 1)));
    assertThat(tmdb.imageRequests()).hasSize(2);

    images.jpegOf(STAGE_TWO);

    assertThat(tmdb.imageRequests()).hasSize(2);
  }

  @Test
  void drawsOneOfOurOwnPostersWithoutAskingTmdb() {
    assertThat(images.jpegOf(new PosterImage(1, "own:001", PosterReveal.TILES, 5, 42))).isPresent();

    assertThat(tmdb.imagesQueries()).isEmpty();
    assertThat(tmdb.imageRequests()).isEmpty();
  }
}
