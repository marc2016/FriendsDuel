package de.friendsduel.round.pixelrace;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * The settings of one race entry.
 *
 * @param track where it is driven, or {@code null} to let chance decide
 */
public record PixelRaceSettings(int laps, @Nullable TrackId track) {

  public PixelRaceSettings {
    if (laps < 1 || laps > 10) {
      throw new RejectionException("Es müssen zwischen 1 und 10 Runden sein.");
    }
  }
}
