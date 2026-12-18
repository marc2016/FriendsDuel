package de.friendsduel.undercover;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface WordPairCatalog {

  /** The packs with at least one selectable pair, in their fixed order. */
  List<UndercoverPack> packs();

  /** All packs in their fixed order, also those without a selectable pair. */
  List<UndercoverPack> allPacks();

  List<WordPair> pick(Optional<String> pack, int count, Set<String> excluded);

  void markAsked(String pairId);
}
