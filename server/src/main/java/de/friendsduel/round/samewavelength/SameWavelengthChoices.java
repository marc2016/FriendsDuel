package de.friendsduel.round.samewavelength;

import java.util.List;

public record SameWavelengthChoices(List<WavelengthChoicePack> packs) {

  public record WavelengthChoicePack(String id, String name, boolean hasScales) {}
}
