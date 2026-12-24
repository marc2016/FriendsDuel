package de.friendsduel.timeline;

import java.util.List;
import java.util.Optional;

public interface TimelineCatalog {

  /** The packs with at least one selectable card, in their fixed order. */
  List<TimelinePack> packs();

  /** All packs, also those without a selectable card, in their fixed order. */
  List<TimelinePack> allPacks();

  /**
   * Cards for one round, those of the pack and not played for the longest time first, with years
   * that do not lie too close to each other as long as there are enough cards.
   */
  List<TimelineCard> deal(Optional<String> pack, int count);

  void markPlayed(String cardId);
}
