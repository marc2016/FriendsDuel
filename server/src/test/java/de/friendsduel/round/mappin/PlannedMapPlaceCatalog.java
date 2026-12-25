package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPlace;
import de.friendsduel.places.MapPlaceCatalog;
import de.friendsduel.places.MapPlacePack;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

final class PlannedMapPlaceCatalog implements MapPlaceCatalog {

  private List<MapPlacePack> packs = List.of(new MapPlacePack("staedte", "Städte", 3));
  private List<MapPlace> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  final List<String> markedAsAsked = new ArrayList<>();

  void names(MapPlacePack... packs) {
    this.packs = List.of(packs);
  }

  void offers(MapPlace... places) {
    offered = List.of(places);
  }

  @Override
  public List<MapPlacePack> allPacks() {
    return packs;
  }

  @Override
  public List<MapPlace> pick(Optional<String> pack, int count) {
    pickedPack = pack;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String placeId) {
    markedAsAsked.add(placeId);
  }
}
