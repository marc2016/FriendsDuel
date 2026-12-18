package de.friendsduel.round.taboo;

import de.friendsduel.taboo.TabooCard;
import de.friendsduel.taboo.TabooCatalog;
import de.friendsduel.taboo.TabooPack;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedTabooCatalog implements TabooCatalog {

  private List<TabooPack> packs = List.of();
  private List<TabooCard> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  final List<String> markedAsDrawn = new ArrayList<>();

  void names(TabooPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(TabooCard... cards) {
    offered = List.of(cards);
  }

  void offers(List<TabooCard> cards) {
    offered = List.copyOf(cards);
  }

  @Override
  public List<TabooPack> packs() {
    return packs.stream().filter(pack -> pack.selectableCards() > 0).toList();
  }

  @Override
  public List<TabooPack> allPacks() {
    return packs;
  }

  @Override
  public List<TabooCard> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markDrawn(String cardId) {
    markedAsDrawn.add(cardId);
  }
}
