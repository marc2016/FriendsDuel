package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.PosterReveal;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class PosterImageTokensTest {

  private static final PosterImage STAGE_THREE =
      new PosterImage(603, "/poster-603.jpg", PosterReveal.TILES, 3, 42);

  private final PosterImageTokens tokens = new PosterImageTokens();

  @Test
  void aTokenLeadsBackToTheImageItWasMadeFor() {
    assertThat(tokens.imageOf(tokens.tokenFor(STAGE_THREE))).contains(STAGE_THREE);
  }

  @Test
  void aTokenRevealsNeitherTheMovieNorItsPosterPath() {
    byte[] decoded = Base64.getUrlDecoder().decode(tokens.tokenFor(STAGE_THREE));

    assertThat(new String(decoded, StandardCharsets.ISO_8859_1))
        .doesNotContain("poster-603")
        .doesNotContain("TILES");
  }

  @Test
  void theSameImageAlwaysGetsTheSameTokenAndAnotherStageAnotherOne() {
    var stageFour = new PosterImage(603, "/poster-603.jpg", PosterReveal.TILES, 4, 42);

    assertThat(tokens.tokenFor(STAGE_THREE))
        .isEqualTo(tokens.tokenFor(STAGE_THREE))
        .isNotEqualTo(tokens.tokenFor(stageFour));
  }

  @Test
  void anAlteredTokenLeadsToNoImage() {
    byte[] altered = Base64.getUrlDecoder().decode(tokens.tokenFor(STAGE_THREE));
    altered[altered.length / 2] ^= 1;

    assertThat(tokens.imageOf(Base64.getUrlEncoder().withoutPadding().encodeToString(altered)))
        .isEmpty();
  }

  @ParameterizedTest
  @ValueSource(
      strings = {"", "abc", "not base64!", "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"})
  void aMadeUpTokenLeadsToNoImage(String madeUp) {
    assertThat(tokens.imageOf(madeUp)).isEmpty();
  }

  @Test
  void aTokenOfAnEarlierServerStartLeadsToNoImage() {
    assertThat(new PosterImageTokens().imageOf(tokens.tokenFor(STAGE_THREE))).isEmpty();
  }
}
