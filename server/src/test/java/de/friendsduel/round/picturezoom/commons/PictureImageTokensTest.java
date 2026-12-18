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
    char last = token.charAt(token.length() - 1);
    String changed = token.substring(0, token.length() - 1) + (last == 'A' ? 'B' : 'A');
    assertThat(tokens.imageOf(changed)).isEmpty();
    assertThat(tokens.imageOf("made-up")).isEmpty();
    assertThat(new PictureImageTokens().imageOf(token)).isEmpty();
  }
}
