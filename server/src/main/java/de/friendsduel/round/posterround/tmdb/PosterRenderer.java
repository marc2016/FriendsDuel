package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.PosterReveal;
import de.friendsduel.round.posterround.Reveal;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Set;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;

final class PosterRenderer {

  static final int WIDTH = 500;
  static final int HEIGHT = 750;
  private static final float JPEG_QUALITY = 0.85f;
  private static final int HIDDEN = 0x1c1c22;

  private PosterRenderer() {}

  static BufferedImage draw(BufferedImage original, PosterReveal reveal, int stage, long tileSeed) {
    BufferedImage poster = resized(original);
    Reveal.blocksAcross(reveal, stage)
        .ifPresent(
            across -> pixelate(poster, across, Reveal.blocksDown(reveal, stage).orElseThrow()));
    if (reveal != PosterReveal.PIXELS) {
      hideTilesExcept(poster, Reveal.visibleTiles(stage, tileSeed));
    }
    return poster;
  }

  static byte[] jpegOf(BufferedImage poster) {
    ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
    ImageWriteParam parameters = writer.getDefaultWriteParam();
    parameters.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
    parameters.setCompressionQuality(JPEG_QUALITY);
    var jpeg = new ByteArrayOutputStream();
    try (var output = ImageIO.createImageOutputStream(jpeg)) {
      writer.setOutput(output);
      writer.write(null, new IIOImage(poster, null, null), parameters);
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    } finally {
      writer.dispose();
    }
    return jpeg.toByteArray();
  }

  private static void hideTilesExcept(BufferedImage poster, Set<Integer> visible) {
    int tileWidth = WIDTH / Reveal.TILES_ACROSS;
    int tileHeight = HEIGHT / Reveal.TILES_DOWN;
    for (int tile = 0; tile < Reveal.TILES; tile++) {
      if (!visible.contains(tile)) {
        int left = tile % Reveal.TILES_ACROSS * tileWidth;
        int top = tile / Reveal.TILES_ACROSS * tileHeight;
        fill(poster, left, top, left + tileWidth, top + tileHeight, HIDDEN);
      }
    }
  }

  private static BufferedImage resized(BufferedImage original) {
    var poster = new BufferedImage(WIDTH, HEIGHT, BufferedImage.TYPE_INT_RGB);
    var graphics = poster.createGraphics();
    // Our own posters are pixel art that fits a whole number of times: their edges stay crisp.
    boolean pixelArt = original.getWidth() < WIDTH && WIDTH % original.getWidth() == 0;
    graphics.setRenderingHint(
        RenderingHints.KEY_INTERPOLATION,
        pixelArt
            ? RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR
            : RenderingHints.VALUE_INTERPOLATION_BILINEAR);
    graphics.drawImage(original, 0, 0, WIDTH, HEIGHT, null);
    graphics.dispose();
    return poster;
  }

  private static void pixelate(BufferedImage poster, int blocksAcross, int blocksDown) {
    for (int row = 0; row < blocksDown; row++) {
      for (int column = 0; column < blocksAcross; column++) {
        int left = column * WIDTH / blocksAcross;
        int right = (column + 1) * WIDTH / blocksAcross;
        int top = row * HEIGHT / blocksDown;
        int bottom = (row + 1) * HEIGHT / blocksDown;
        fill(poster, left, top, right, bottom, averageOf(poster, left, top, right, bottom));
      }
    }
  }

  private static int averageOf(BufferedImage poster, int left, int top, int right, int bottom) {
    long red = 0;
    long green = 0;
    long blue = 0;
    for (int y = top; y < bottom; y++) {
      for (int x = left; x < right; x++) {
        int rgb = poster.getRGB(x, y);
        red += (rgb >> 16) & 0xff;
        green += (rgb >> 8) & 0xff;
        blue += rgb & 0xff;
      }
    }
    long pixels = (long) (right - left) * (bottom - top);
    return (int) (red / pixels) << 16 | (int) (green / pixels) << 8 | (int) (blue / pixels);
  }

  private static void fill(
      BufferedImage poster, int left, int top, int right, int bottom, int rgb) {
    for (int y = top; y < bottom; y++) {
      for (int x = left; x < right; x++) {
        poster.setRGB(x, y, rgb);
      }
    }
  }
}
