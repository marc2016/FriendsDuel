package de.friendsduel.round.picturezoom.commons;

import de.friendsduel.round.picturezoom.PictureAvailability;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.Executor;
import javax.imageio.ImageIO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class PictureImages implements PictureAvailability {

  private static final Logger LOG = LoggerFactory.getLogger(PictureImages.class);

  private static final int ORIGINALS = 60;
  private static final int STAGES = 600;

  private final CommonsClient commons;
  private final BoundedCache<String, BufferedImage> originals = new BoundedCache<>(ORIGINALS);
  private final BoundedCache<PictureImage, byte[]> stages = new BoundedCache<>(STAGES);
  private final Executor background;

  @Autowired
  public PictureImages(CommonsClient commons) {
    this(commons, preload -> Thread.ofVirtual().start(preload));
  }

  public PictureImages(CommonsClient commons, Executor background) {
    this.commons = commons;
    this.background = background;
  }

  public void preload(List<String> files) {
    files.forEach(file -> background.execute(() -> originalOf(file)));
  }

  @Override
  public boolean isLoadable(String file) {
    return originalOf(file).isPresent();
  }

  public Optional<byte[]> jpegOf(PictureImage image) {
    return stages.get(
        image,
        () ->
            originalOf(image.file())
                .map(original -> ZoomRenderer.jpegOf(ZoomRenderer.draw(original, image))));
  }

  private Optional<BufferedImage> originalOf(String file) {
    return originals.get(file, () -> loaded(file));
  }

  private Optional<BufferedImage> loaded(String file) {
    try {
      return Optional.ofNullable(ImageIO.read(new ByteArrayInputStream(commons.original(file))))
          .or(() -> {
            LOG.warn("Commons file {} is no readable image", file);
            return Optional.empty();
          });
    } catch (IOException | RuntimeException failed) {
      LOG.warn("Commons file {} could not be loaded: {}", file, failed.getMessage());
      return Optional.empty();
    }
  }
}
