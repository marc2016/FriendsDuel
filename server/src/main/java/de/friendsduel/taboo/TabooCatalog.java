package de.friendsduel.taboo;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface TabooCatalog {

  /** The packs with at least one selectable card, in their fixed order. */
  List<TabooPack> packs();

  /** All packs in their fixed order, also those without a selectable card. */
  List<TabooPack> allPacks();

  /** Up to {@code count} cards, never drawn first, filled up from the other packs. */
  List<TabooCard> pick(Optional<String> pack, int count, Set<String> excluded);

  void markDrawn(String cardId);
}
