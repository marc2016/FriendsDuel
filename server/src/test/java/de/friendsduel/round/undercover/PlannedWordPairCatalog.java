package de.friendsduel.round.undercover;

import de.friendsduel.undercover.UndercoverPack;
import de.friendsduel.undercover.WordPair;
import de.friendsduel.undercover.WordPairCatalog;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedWordPairCatalog implements WordPairCatalog {

  static final WordPair COFFEE =
      new WordPair("uc-et-0001", "essen-trinken", "Kaffee", "Tee", "leicht");
  static final WordPair BEER =
      new WordPair("uc-et-0002", "essen-trinken", "Bier", "Wein", "leicht");
  static final WordPair APPLE =
      new WordPair("uc-et-0007", "essen-trinken", "Apfel", "Birne", "leicht");

  private List<UndercoverPack> packs =
      List.of(new UndercoverPack("essen-trinken", "Essen & Trinken", 104));
  private List<WordPair> offered = List.of(COFFEE, BEER, APPLE);
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  int picks;
  final List<String> markedAsAsked = new ArrayList<>();

  void names(UndercoverPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(WordPair... pairs) {
    offered = List.of(pairs);
  }

  @Override
  public List<UndercoverPack> packs() {
    return packs.stream().filter(pack -> pack.selectablePairs() > 0).toList();
  }

  @Override
  public List<UndercoverPack> allPacks() {
    return packs;
  }

  @Override
  public List<WordPair> pick(Optional<String> pack, int count, Set<String> excluded) {
    picks++;
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String pairId) {
    markedAsAsked.add(pairId);
  }
}
