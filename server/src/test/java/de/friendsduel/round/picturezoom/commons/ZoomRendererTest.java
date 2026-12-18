package de.friendsduel.round.picturezoom.commons;

import static org.assertj.core.api.Assertions.assertThat;

import java.awt.Color;
import java.awt.image.BufferedImage;
import org.junit.jupiter.api.Test;

class ZoomRendererTest {

  // Left half red, right half blue, 2000 × 1000.
  private static BufferedImage halves() {
    var image = new BufferedImage(2000, 1000, BufferedImage.TYPE_INT_RGB);
    var graphics = image.createGraphics();
    graphics.setColor(Color.RED);
    graphics.fillRect(0, 0, 1000, 1000);
    graphics.setColor(Color.BLUE);
    graphics.fillRect(1000, 0, 1000, 1000);
    graphics.dispose();
    return image;
  }

  @Test
  void stage0AroundALeftFocusShowsNothingOfTheRightHalf() {
    BufferedImage part = ZoomRenderer.draw(halves(), new PictureImage("x.jpg", 0.2, 0.5, 0));
    assertThat(part.getWidth()).isEqualTo(ZoomRenderer.MAX_WIDTH);
    assertThat(part.getHeight()).isEqualTo(480);
    for (int x = 0; x < part.getWidth(); x += 10) {
      assertThat(new Color(part.getRGB(x, 240)).getBlue()).isLessThan(30);
    }
  }

  @Test
  void stage20ShowsTheWholePicture() {
    BufferedImage part = ZoomRenderer.draw(halves(), new PictureImage("x.jpg", 0.2, 0.5, 20));
    assertThat(new Color(part.getRGB(10, 10)).getRed()).isGreaterThan(200);
    assertThat(new Color(part.getRGB(part.getWidth() - 10, 10)).getBlue()).isGreaterThan(200);
  }

  @Test
  void aFocusOnTheRightEdgeStillFillsThePart() {
    BufferedImage part = ZoomRenderer.draw(halves(), new PictureImage("x.jpg", 1.0, 1.0, 0));
    assertThat(new Color(part.getRGB(0, 0)).getBlue()).isGreaterThan(200);
    assertThat(new Color(part.getRGB(part.getWidth() - 1, part.getHeight() - 1)).getBlue())
        .isGreaterThan(200);
  }
}
