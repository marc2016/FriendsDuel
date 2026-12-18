package de.friendsduel.picture;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A picture of the catalog: the answers that count, the Commons file it shows and its licence. The
 * focus is the point the zoom starts from, as a share of width and height.
 */
public record PictureEntry(
    String id,
    String pack,
    String answer,
    List<String> accepted,
    List<String> tooGeneral,
    List<String> confusions,
    String difficulty,
    String file,
    @Nullable String author,
    String licence,
    @Nullable String licenceUrl,
    double focusX,
    double focusY) {

  public static final double CENTRE = 0.5;

  public PictureEntry {
    accepted = List.copyOf(accepted);
    tooGeneral = List.copyOf(tooGeneral);
    confusions = List.copyOf(confusions);
  }
}
