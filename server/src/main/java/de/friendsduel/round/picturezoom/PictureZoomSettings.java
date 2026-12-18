package de.friendsduel.round.picturezoom;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record PictureZoomSettings(
    int pictures, @Nullable String pack, @Nullable String packName, int secondsToFull) {

  public PictureZoomSettings {
    if (pictures < 1 || pictures > 10) {
      throw new RejectionException("Die Zahl der Bilder muss zwischen 1 und 10 liegen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToFull < 15 || secondsToFull > 40) {
      throw new RejectionException("Bis ein Bild ganz zu sehen ist, vergehen 15 bis 40 Sekunden.");
    }
  }
}
