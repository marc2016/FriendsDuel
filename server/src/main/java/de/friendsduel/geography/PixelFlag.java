package de.friendsduel.geography;

import java.util.List;

/**
 * A flag of 24 by 18 pixels.
 *
 * @param pixels row by row the place of the colour in {@code colours} to the base 36, or a dot
 *     where the flag has no cloth
 */
public record PixelFlag(List<String> colours, String pixels) {

  public PixelFlag {
    colours = List.copyOf(colours);
  }
}
