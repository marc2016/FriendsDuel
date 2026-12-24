package de.friendsduel.wavelength;

import java.util.List;
import java.util.Optional;

public interface WavelengthCatalog {

  /** All packs in their fixed order, also those without a selectable scale. */
  List<WavelengthPack> allPacks();

  /** Up to {@code count} scales, never drawn first, filled up from the other packs. */
  List<WavelengthScale> pick(Optional<String> pack, int count);

  void markDrawn(String scaleId);
}
