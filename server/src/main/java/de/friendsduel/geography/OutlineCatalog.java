package de.friendsduel.geography;

import java.util.List;
import java.util.Optional;

public interface OutlineCatalog {

  /** All packs in their fixed order, also those without a selectable entry. */
  List<OutlinePack> allPacks();

  /** Up to {@code count} entries, never drawn first, filled up from the other packs. */
  List<OutlineEntry> pick(Optional<String> pack, int count);

  void markDrawn(String entryId);
}
