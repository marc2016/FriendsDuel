package de.friendsduel.round.picturezoom.commons;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class PictureImageTokensTest {

  private final PictureImageTokens tokens = new PictureImageTokens();
  private final PictureImage image = new PictureImage("Igel.jpg", 0.4, 0.6, 3);

  @Test
  void aTokenGivesBackItsImage() {
    assertThat(tokens.imageOf(tokens.tokenFor(image))).contains(image);
  }

  @Test
  void theTokenNamesNeitherFileNorStage() {
    String token = tokens.tokenFor(image);
    assertThat(token).doesNotContainIgnoringCase("igel");
    assertThat(tokens.tokenFor(new PictureImage("Igel.jpg", 0.4, 0.6, 4))).isNotEqualTo(token);
  }

  @Test
  void aChangedOrForeignTokenGivesNothing() {
    String token = tokens.tokenFor(image);
    // The first character carries six bits of the token; the last one may carry only ignored
    // padding bits, so changing it would sometimes leave the token as it was.
    char first = token.charAt(0);
    String changed = (first == 'A' ? 'B' : 'A') + token.substring(1);
    assertThat(tokens.imageOf(changed)).isEmpty();
    assertThat(tokens.imageOf("made-up")).isEmpty();
    assertThat(new PictureImageTokens().imageOf(token)).isEmpty();
  }
}
