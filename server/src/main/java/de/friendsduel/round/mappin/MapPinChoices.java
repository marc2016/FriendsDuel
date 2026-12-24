package de.friendsduel.round.mappin;

import java.util.List;

public record MapPinChoices(List<MapPinPack> packs) {

  public record MapPinPack(String id, String name, boolean hasPlaces) {}
}
