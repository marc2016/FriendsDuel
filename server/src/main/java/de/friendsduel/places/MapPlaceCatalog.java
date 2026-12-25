package de.friendsduel.places;

import java.util.List;
import java.util.Optional;

public interface MapPlaceCatalog {

  /** All packs in their fixed order, also those without a selectable place. */
  List<MapPlacePack> allPacks();

  List<MapPlace> pick(Optional<String> pack, int count);

  void markAsked(String placeId);
}
