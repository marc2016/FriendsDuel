package de.friendsduel.bluff;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface BluffCatalog {

  /** The packs with at least one selectable question, in their fixed order. */
  List<BluffPack> packs();

  /** All packs, also those without a selectable question, in their fixed order. */
  List<BluffPack> allPacks();

  List<BluffQuestion> pick(Optional<String> pack, int count, Set<String> excluded);

  void markAsked(String questionId);
}
