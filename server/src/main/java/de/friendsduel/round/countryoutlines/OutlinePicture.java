package de.friendsduel.round.countryoutlines;

import de.friendsduel.geography.OutlineMap;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.BitSet;
import javax.imageio.ImageIO;

/** Draws the map the players see for a language model to look at. */
final class OutlinePicture {

  private static final int SCALE = 3;
  private static final int EMPTY = 0xffffff;
  private static final int SHAPE = 0xf2c200;
  private static final int LAND = 0xb0b0b8;
  private static final int BORDER = 0x505058;
  private static final int SEA = 0x4f8fd6;
  private static final int PLACE = 0xe3342f;
  private static final int PLACE_SIZE = 2;

  private OutlinePicture() {}

  /**
   * @param hints 0 for the shape alone, 1 with the neighbours and the sea, 2 with the place
   */
  static byte[] pngOf(OutlineMap map, int hints) {
    BitSet shape = OutlineMap.cellsOf(map.outline());
    BitSet land = OutlineMap.cellsOf(map.land());
    BitSet borders = OutlineMap.cellsOf(map.borders());
    var image =
        new BufferedImage(
            OutlineMap.COLUMNS * SCALE, OutlineMap.ROWS * SCALE, BufferedImage.TYPE_INT_RGB);
    for (int y = 0; y < image.getHeight(); y++) {
      for (int x = 0; x < image.getWidth(); x++) {
        int column = x / SCALE;
        int row = y / SCALE;
        int cell = row * OutlineMap.COLUMNS + column;
        boolean isPlace =
            hints >= 2
                && Math.abs(column - map.placeX()) <= PLACE_SIZE
                && Math.abs(row - map.placeY()) <= PLACE_SIZE;
        int around = land.get(cell) ? borders.get(cell) ? BORDER : LAND : SEA;
        image.setRGB(x, y, isPlace ? PLACE : shape.get(cell) ? SHAPE : hints >= 1 ? around : EMPTY);
      }
    }
    var png = new ByteArrayOutputStream();
    try {
      ImageIO.write(image, "png", png);
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    }
    return png.toByteArray();
  }
}
