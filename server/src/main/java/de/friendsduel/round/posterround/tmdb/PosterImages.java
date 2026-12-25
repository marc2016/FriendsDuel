package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.own.OwnPosters;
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
public class PosterImages {

  private static final Logger LOG = LoggerFactory.getLogger(PosterImages.class);

  private static final int ORIGINALS = 200;
  private static final int STAGES = 1200;

  private final TmdbClient tmdb;
  private final OwnPosters ownPosters;
  private final BoundedCache<String, byte[]> originals = new BoundedCache<>(ORIGINALS);
  private final BoundedCache<PosterImage, byte[]> stages = new BoundedCache<>(STAGES);

  private final Executor background;

  @Autowired
  public PosterImages(TmdbClient tmdb, OwnPosters ownPosters) {
    this(tmdb, ownPosters, preload -> Thread.ofVirtual().start(preload));
  }

  public PosterImages(TmdbClient tmdb, OwnPosters ownPosters, Executor background) {
    this.tmdb = tmdb;
    this.ownPosters = ownPosters;
    this.background = background;
  }

  public void preload(List<PosterImage> images) {
    images.forEach(image -> background.execute(() -> originalOf(image)));
  }

  public Optional<byte[]> jpegOf(PosterImage image) {
    return stages.get(image, () -> drawn(image));
  }

  private Optional<byte[]> drawn(PosterImage image) {
    return originalOf(image)
        .flatMap(original -> decoded(image, original))
        .map(original ->
            PosterRenderer.jpegOf(
                PosterRenderer.draw(original, image.reveal(), image.stage(), image.tileSeed())));
  }

  private Optional<byte[]> originalOf(PosterImage image) {
    return originals.get(
        image.posterPath(),
        () -> ownPosters.imageAt(image.posterPath()).or(() -> loadedOriginalOf(image)));
  }

  private static Optional<BufferedImage> decoded(PosterImage image, byte[] original) {
    try {
      return Optional.ofNullable(ImageIO.read(new ByteArrayInputStream(original)))
          .or(() -> unreadable(image));
    } catch (IOException failed) {
      return unreadable(image);
    }
  }

  private static Optional<BufferedImage> unreadable(PosterImage image) {
    LOG.warn("Poster of movie {} is no readable image", image.tmdbId());
    return Optional.empty();
  }

  private Optional<byte[]> loadedOriginalOf(PosterImage image) {
    try {
      return Optional.of(tmdb.poster(textlessPathOf(image).orElse(image.posterPath())));
    } catch (RuntimeException failed) {
      LOG.warn(
          "Poster of movie {} could not be loaded: {}",
          image.tmdbId(),
          TmdbFailures.describe(failed));
      return Optional.empty();
    }
  }

  private Optional<String> textlessPathOf(PosterImage image) {
    try {
      return tmdb.textlessPosterPath(image.tmdbId());
    } catch (RuntimeException failed) {
      return Optional.empty();
    }
  }
}
