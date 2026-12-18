package de.friendsduel.estimation;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface EstimationCatalog {

  /** The packs with at least one selectable question, in their fixed order. */
  List<EstimationPack> packs();

  /** All packs, also those without a selectable question, in their fixed order. */
  List<EstimationPack> allPacks();

  List<EstimationQuestion> pick(Optional<String> pack, int count, Set<String> excluded);

  void markAsked(String questionId);
}
