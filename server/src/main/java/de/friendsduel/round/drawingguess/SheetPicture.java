package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.StrokePiece;
import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Path2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;

// Draws strokes as the picture the players see, at half its size, for a language model to look at.
// Colours and widths are those of the drawing board (web/src/looks/drawingPalette.ts, strokes.ts).
final class SheetPicture {

  private static final double SCALE = 0.5;
  private static final float PEN_WIDTH = 7;
  private static final String ERASER = "e";
  private static final Map<String, Color> COLOURS =
      Map.of(
          "0", new Color(0x1b1b1f),
          "1", new Color(0xe3342f),
          "2", new Color(0x1f5fd6),
          "3", new Color(0x2f9e44),
          "4", new Color(0xf2c200),
          "5", new Color(0x8a5a2b));

  private SheetPicture() {}

  static byte[] pngOf(List<StrokePiece> strokes) {
    var image =
        new BufferedImage(
            (int) (StrokePiece.WIDTH * SCALE),
            (int) (StrokePiece.HEIGHT * SCALE),
            BufferedImage.TYPE_INT_RGB);
    Graphics2D graphics = image.createGraphics();
    graphics.setColor(Color.WHITE);
    graphics.fillRect(0, 0, image.getWidth(), image.getHeight());
    graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
    graphics.scale(SCALE, SCALE);
    strokes.forEach(stroke -> draw(graphics, stroke));
    graphics.dispose();
    var png = new ByteArrayOutputStream();
    try {
      ImageIO.write(image, "png", png);
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    }
    return png.toByteArray();
  }

  private static void draw(Graphics2D graphics, StrokePiece stroke) {
    boolean erasing = stroke.tool().equals(ERASER);
    graphics.setColor(erasing ? Color.WHITE : COLOURS.get(stroke.tool()));
    graphics.setStroke(
        new BasicStroke(
            erasing ? PEN_WIDTH * 3 : PEN_WIDTH, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
    var path = new Path2D.Double();
    String points = stroke.points();
    for (int at = 0; at < points.length(); at += 4) {
      int x = Integer.parseInt(points.substring(at, at + 2), 36);
      int y = Integer.parseInt(points.substring(at + 2, at + 4), 36);
      if (at == 0) {
        path.moveTo(x, y);
      }
      path.lineTo(x, y);
    }
    graphics.draw(path);
  }
}
