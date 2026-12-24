package de.friendsduel.drawing;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface DrawingCatalog {

  List<DrawingPack> packs();

  // Also packs without a selectable term, so that settings naming them stay readable.
  List<DrawingPack> allPacks();

  List<DrawingTerm> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded);

  void markDrawn(String termId);
}
