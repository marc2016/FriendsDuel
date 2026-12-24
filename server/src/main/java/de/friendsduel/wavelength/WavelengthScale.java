package de.friendsduel.wavelength;

import java.util.List;

/**
 * A scale between two opposites. {@code hints} are five examples that lie evenly spread on it from
 * left to right; a bot without a language model gives them as its hints.
 */
public record WavelengthScale(
    String id, String pack, String left, String right, List<String> hints) {

  public WavelengthScale {
    hints = List.copyOf(hints);
  }
}
