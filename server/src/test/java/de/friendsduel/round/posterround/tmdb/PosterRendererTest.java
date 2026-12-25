package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.PosterReveal;
import de.friendsduel.round.posterround.Reveal;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class PosterRendererTest {

  private static final BufferedImage NOISE = noise(PosterRenderer.WIDTH, PosterRenderer.HEIGHT);

  @Test
  void aPixelatedPosterAtStageZeroHoldsNoMoreColorsThanItsFiveByEightBlocks() {
    BufferedImage drawn = PosterRenderer.draw(NOISE, PosterReveal.PIXELS, 0, 7);

    assertThat(drawn.getWidth()).isEqualTo(PosterRenderer.WIDTH);
    assertThat(drawn.getHeight()).isEqualTo(PosterRenderer.HEIGHT);
    assertThat(colorsOf(drawn)).hasSizeBetween(2, blocksAt(0));
  }

  @Test
  void eachLaterPixelatedStageHasFinerBlocksButNeverMoreColorsThanBlocks() {
    int colorsBefore = 0;
    for (int stage = 0; stage < 10; stage++) {
      int blocks = blocksAt(stage);

      int colors = colorsOf(PosterRenderer.draw(NOISE, PosterReveal.PIXELS, stage, 7)).size();

      assertThat(colors)
          .as("stage %d", stage)
          .isGreaterThan(colorsBefore)
          .isLessThanOrEqualTo(blocks);
      colorsBefore = colors;
    }
  }

  @Test
  void aPixelatedPosterAtStageTenIsSharp() {
    assertThat(pixelsOf(PosterRenderer.draw(NOISE, PosterReveal.PIXELS, 10, 7)))
        .isEqualTo(pixelsOf(NOISE));
  }

  @Test
  void tilesAtStageZeroShowOneSharpTileAndOneUniformColorEverywhereElse() {
    BufferedImage drawn = PosterRenderer.draw(NOISE, PosterReveal.TILES, 0, 7);

    Set<Integer> visible = Reveal.visibleTiles(0, 7);
    var hiddenColors = new HashSet<Integer>();
    for (int tile = 0; tile < Reveal.TILES; tile++) {
      if (visible.contains(tile)) {
        assertThat(pixelsOf(tileOf(drawn, tile))).isEqualTo(pixelsOf(tileOf(NOISE, tile)));
      } else {
        hiddenColors.addAll(colorsOf(tileOf(drawn, tile)));
      }
    }
    assertThat(hiddenColors).hasSize(1);
  }

  @Test
  void tilesAtTheLastStageShowTheWholeSharpPoster() {
    assertThat(pixelsOf(PosterRenderer.draw(NOISE, PosterReveal.TILES, 23, 7)))
        .isEqualTo(pixelsOf(NOISE));
  }

  @Test
  void bothAtStageZeroShowOneCoarselyPixelatedTileAndNothingElse() {
    BufferedImage drawn = PosterRenderer.draw(NOISE, PosterReveal.BOTH, 0, 7);

    Set<Integer> visible = Reveal.visibleTiles(0, 7);
    var visibleColors = new HashSet<Integer>();
    var hiddenColors = new HashSet<Integer>();
    for (int tile = 0; tile < Reveal.TILES; tile++) {
      (visible.contains(tile) ? visibleColors : hiddenColors).addAll(colorsOf(tileOf(drawn, tile)));
    }
    assertThat(visibleColors).hasSizeBetween(1, blocksAt(0));
    assertThat(hiddenColors).hasSize(1).doesNotContainAnyElementsOf(visibleColors);
  }

  @Test
  void aTileShownSharpAtOneStageStaysSharpAtTheNextAndEachStageShowsMoreTiles() {
    Set<Integer> sharpBefore = sharpTilesOf(PosterRenderer.draw(NOISE, PosterReveal.TILES, 1, 7));
    for (int stage = 2; stage <= 23; stage++) {
      Set<Integer> sharp = sharpTilesOf(PosterRenderer.draw(NOISE, PosterReveal.TILES, stage, 7));

      assertThat(sharp)
          .as("stage %d", stage)
          .containsAll(sharpBefore)
          .hasSize(sharpBefore.size() + 1);
      sharpBefore = sharp;
    }
  }

  @Test
  void bothShowMoreTilesEachStageAndTheVisibleTilesGetFinerButNeverHoldMoreColorsThanBlocks() {
    int stillHiddenAtStageTwentyTwo =
        IntStream.range(0, Reveal.TILES)
            .filter(tile -> !Reveal.visibleTiles(22, 7).contains(tile))
            .findFirst()
            .orElseThrow();
    Set<Integer> hidden =
        colorsOf(
            tileOf(
                PosterRenderer.draw(NOISE, PosterReveal.BOTH, 22, 7), stillHiddenAtStageTwentyTwo));
    int tilesBefore = 0;
    int colorsBefore = 0;
    for (int stage = 1; stage < 23; stage++) {
      int blocks =
          Reveal.blocksAcross(PosterReveal.BOTH, stage).orElseThrow()
              * Reveal.blocksDown(PosterReveal.BOTH, stage).orElseThrow();
      BufferedImage drawn = PosterRenderer.draw(NOISE, PosterReveal.BOTH, stage, 7);

      int tiles = 0;
      var visibleColors = new HashSet<Integer>();
      for (int tile = 0; tile < Reveal.TILES; tile++) {
        Set<Integer> colors = colorsOf(tileOf(drawn, tile));
        if (!colors.equals(hidden)) {
          tiles++;
          visibleColors.addAll(colors);
        }
      }

      assertThat(tiles).as("tiles at stage %d", stage).isGreaterThan(tilesBefore);
      assertThat(visibleColors.size())
          .as("colors at stage %d", stage)
          .isGreaterThan(colorsBefore)
          .isLessThanOrEqualTo(blocks);
      tilesBefore = tiles;
      colorsBefore = visibleColors.size();
    }
  }

  @Test
  void aDrawnPosterIsDeliveredAsJpegOfFiveHundredBySevenHundredFiftyPixels() throws IOException {
    byte[] jpeg = PosterRenderer.jpegOf(PosterRenderer.draw(NOISE, PosterReveal.PIXELS, 3, 7));

    BufferedImage read = ImageIO.read(new ByteArrayInputStream(jpeg));
    assertThat(read.getWidth()).isEqualTo(PosterRenderer.WIDTH);
    assertThat(read.getHeight()).isEqualTo(PosterRenderer.HEIGHT);
    assertThat(jpeg).startsWith((byte) 0xff, (byte) 0xd8);
  }

  private static Set<Integer> sharpTilesOf(BufferedImage drawn) {
    var sharp = new HashSet<Integer>();
    for (int tile = 0; tile < Reveal.TILES; tile++) {
      if (Arrays.equals(pixelsOf(tileOf(drawn, tile)), pixelsOf(tileOf(NOISE, tile)))) {
        sharp.add(tile);
      }
    }
    return sharp;
  }

  private static int blocksAt(int stage) {
    return Reveal.blocksAcross(PosterReveal.PIXELS, stage).orElseThrow()
        * Reveal.blocksDown(PosterReveal.PIXELS, stage).orElseThrow();
  }

  private static BufferedImage tileOf(BufferedImage image, int tile) {
    int width = PosterRenderer.WIDTH / Reveal.TILES_ACROSS;
    int height = PosterRenderer.HEIGHT / Reveal.TILES_DOWN;
    return image.getSubimage(
        tile % Reveal.TILES_ACROSS * width, tile / Reveal.TILES_ACROSS * height, width, height);
  }

  private static int[] pixelsOf(BufferedImage image) {
    return image.getRGB(0, 0, image.getWidth(), image.getHeight(), null, 0, image.getWidth());
  }

  private static Set<Integer> colorsOf(BufferedImage image) {
    var colors = new HashSet<Integer>();
    for (int y = 0; y < image.getHeight(); y++) {
      for (int x = 0; x < image.getWidth(); x++) {
        colors.add(image.getRGB(x, y));
      }
    }
    return colors;
  }

  static BufferedImage noise(int width, int height) {
    var random = new Random(1);
    var image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
    for (int y = 0; y < height; y++) {
      for (int x = 0; x < width; x++) {
        image.setRGB(x, y, random.nextInt(0x1000000));
      }
    }
    return image;
  }

  @Test
  void pixelArtThatFitsAWholeNumberOfTimesKeepsItsCrispEdges() {
    var art = new BufferedImage(100, 150, BufferedImage.TYPE_INT_RGB);
    art.setRGB(0, 0, 0xffffff);

    BufferedImage drawn = PosterRenderer.draw(art, PosterReveal.TILES, 23, 7);

    assertThat(colorsOf(drawn)).hasSize(2);
  }
}
