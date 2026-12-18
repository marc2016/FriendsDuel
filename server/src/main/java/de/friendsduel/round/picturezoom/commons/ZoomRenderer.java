package de.friendsduel.round.picturezoom.commons;

import de.friendsduel.round.picturezoom.ZoomStages;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;

/** Cuts the part a stage shows out of the original: nothing of the picture outside it. */
final class ZoomRenderer {

  static final int MAX_WIDTH = 960;
  private static final float JPEG_QUALITY = 0.85f;

  private ZoomRenderer() {}

  static BufferedImage draw(BufferedImage original, PictureImage image) {
    double share = ZoomStages.shareAt(image.stage());
    int width = original.getWidth();
    int height = original.getHeight();
    int partWidth = Math.max(1, (int) Math.round(width * share));
    int partHeight = Math.max(1, (int) Math.round(height * share));
    int left =
        Math.min(
            width - partWidth,
            (int) Math.round(ZoomStages.startAt(image.stage(), image.focusX()) * width));
    int top =
        Math.min(
            height - partHeight,
            (int) Math.round(ZoomStages.startAt(image.stage(), image.focusY()) * height));
    int outWidth = Math.min(MAX_WIDTH, width);
    int outHeight = Math.max(1, (int) Math.round((double) outWidth * height / width));
    var part = new BufferedImage(outWidth, outHeight, BufferedImage.TYPE_INT_RGB);
    var graphics = part.createGraphics();
    graphics.setRenderingHint(
        RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
    graphics.setColor(java.awt.Color.WHITE);
    graphics.fillRect(0, 0, outWidth, outHeight);
    graphics.drawImage(
        original, 0, 0, outWidth, outHeight, left, top, left + partWidth, top + partHeight, null);
    graphics.dispose();
    return part;
  }

  static byte[] jpegOf(BufferedImage part) {
    ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
    ImageWriteParam parameters = writer.getDefaultWriteParam();
    parameters.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
    parameters.setCompressionQuality(JPEG_QUALITY);
    var jpeg = new ByteArrayOutputStream();
    try (var output = ImageIO.createImageOutputStream(jpeg)) {
      writer.setOutput(output);
      writer.write(null, new IIOImage(part, null, null), parameters);
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    } finally {
      writer.dispose();
    }
    return jpeg.toByteArray();
  }
}
