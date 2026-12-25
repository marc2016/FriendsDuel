package de.friendsduel.round.countryoutlines;

import de.friendsduel.geography.OutlineCatalog;
import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineKind;
import de.friendsduel.geography.OutlinePack;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

final class PlannedOutlineCatalog implements OutlineCatalog {

  static final OutlineEntry CROATIA = country("HR", "Kroatien", List.of(), "Zagreb");
  static final OutlineEntry IRELAND = country("IE", "Irland", List.of("Island", "Iran"), "Dublin");
  static final OutlineEntry ALGERIA = country("DZ", "Algerien", List.of(), "Algier");

  List<OutlinePack> packs = List.of(new OutlinePack("laender-leicht", "Länder: leicht", 3));
  List<OutlineEntry> entries = List.of(CROATIA, IRELAND, ALGERIA);
  Optional<String> pickedPack = Optional.empty();
  final List<String> drawn = new ArrayList<>();

  private static OutlineEntry country(
      String id, String name, List<String> confusions, String place) {
    return new OutlineEntry(
        id,
        "laender-leicht",
        OutlineKind.COUNTRY,
        name,
        List.of(name),
        confusions,
        place,
        "Ein Satz über " + name + ".");
  }

  @Override
  public List<OutlinePack> allPacks() {
    return packs;
  }

  @Override
  public List<OutlineEntry> pick(Optional<String> pack, int count) {
    pickedPack = pack;
    return entries.stream().limit(count).toList();
  }

  @Override
  public void markDrawn(String entryId) {
    drawn.add(entryId);
  }
}
