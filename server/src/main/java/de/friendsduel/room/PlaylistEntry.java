package de.friendsduel.room;

import java.util.Map;

public record PlaylistEntry(String roundType, Map<String, Object> settings, int multiplier) {

  private static final int MIN_MULTIPLIER = 1;
  private static final int MAX_MULTIPLIER = 5;

  public PlaylistEntry {
    if (multiplier < MIN_MULTIPLIER || multiplier > MAX_MULTIPLIER) {
      throw new RejectionException(
          "Der Multiplikator muss zwischen %d und %d liegen."
              .formatted(MIN_MULTIPLIER, MAX_MULTIPLIER));
    }
  }

  PlaylistEntry withMultiplier(int newMultiplier) {
    return new PlaylistEntry(roundType, settings, newMultiplier);
  }

  PlaylistEntry withSettings(Map<String, Object> newSettings) {
    return new PlaylistEntry(roundType, newSettings, multiplier);
  }
}
