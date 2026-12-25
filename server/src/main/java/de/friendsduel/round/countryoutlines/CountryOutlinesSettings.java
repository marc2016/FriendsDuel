package de.friendsduel.round.countryoutlines;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record CountryOutlinesSettings(
    int outlines, int secondsPerHint, @Nullable String pack, @Nullable String packName) {

  public CountryOutlinesSettings {
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (outlines < 1 || outlines > 15) {
      throw new RejectionException("Die Zahl der Umrisse muss zwischen 1 und 15 liegen.");
    }
    if (secondsPerHint < 5 || secondsPerHint > 30) {
      throw new RejectionException("Die Zeit je Hinweis muss zwischen 5 und 30 Sekunden liegen.");
    }
  }
}
