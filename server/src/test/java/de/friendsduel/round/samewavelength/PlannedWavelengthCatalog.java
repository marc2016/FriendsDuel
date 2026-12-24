package de.friendsduel.round.samewavelength;

import de.friendsduel.wavelength.WavelengthCatalog;
import de.friendsduel.wavelength.WavelengthPack;
import de.friendsduel.wavelength.WavelengthScale;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

final class PlannedWavelengthCatalog implements WavelengthCatalog {

  static final WavelengthScale EMBARRASSING =
      new WavelengthScale(
          "wel-1",
          "alltag",
          "peinlich",
          "cool",
          List.of("Stolpern", "Bauchtasche", "Mütze", "Sonnenbrille", "Rückwärtssalto"));

  List<WavelengthPack> packs = List.of(new WavelengthPack("alltag", "Alltag", 12));
  int most = Integer.MAX_VALUE;
  Optional<String> pickedPack = Optional.empty();
  final List<String> drawn = new ArrayList<>();

  @Override
  public List<WavelengthPack> allPacks() {
    return packs;
  }

  @Override
  public List<WavelengthScale> pick(Optional<String> pack, int count) {
    pickedPack = pack;
    return IntStream.range(0, Math.min(count, most)).mapToObj(number -> EMBARRASSING).toList();
  }

  @Override
  public void markDrawn(String scaleId) {
    drawn.add(scaleId);
  }
}
