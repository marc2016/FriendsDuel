package de.friendsduel.round.musicquiz.deezer;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Base64;
import org.junit.jupiter.api.Test;

class MusicTokensTest {

  private final MusicTokens tokens = new MusicTokens();

  @Test
  void aTokenOpensToWhatItSealed() {
    var media = new MusicMedia(1001, 5, 42);

    assertThat(tokens.mediaOf(tokens.tokenFor(media))).contains(media);
  }

  @Test
  void theSameMediaGetsTheSameAddressAndAnotherSaltAnother() {
    assertThat(tokens.tokenFor(new MusicMedia(1001, 5, 42)))
        .isEqualTo(tokens.tokenFor(new MusicMedia(1001, 5, 42)))
        .isNotEqualTo(tokens.tokenFor(new MusicMedia(1001, 5, 43)));
  }

  @Test
  void aChangedTokenOpensToNothing() {
    byte[] token = Base64.getUrlDecoder().decode(tokens.tokenFor(new MusicMedia(1001, 2, 42)));
    token[token.length - 20] ^= 1;

    assertThat(tokens.mediaOf(Base64.getUrlEncoder().withoutPadding().encodeToString(token)))
        .isEmpty();
    assertThat(tokens.mediaOf("not-a-token")).isEmpty();
    assertThat(tokens.mediaOf("")).isEmpty();
  }

  @Test
  void anotherServerCannotOpenTheToken() {
    String token = tokens.tokenFor(new MusicMedia(1001, 2, 42));

    assertThat(new MusicTokens().mediaOf(token)).isEmpty();
  }
}
