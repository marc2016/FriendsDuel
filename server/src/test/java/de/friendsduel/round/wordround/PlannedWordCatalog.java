package de.friendsduel.round.wordround;

import de.friendsduel.words.WordCatalog;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordPack;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedWordCatalog implements WordCatalog {

  private List<WordPack> packs = List.of();
  private List<WordCategory> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  final List<String> markedAsPlayed = new ArrayList<>();

  void names(WordPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(WordCategory... categories) {
    offered = List.of(categories);
  }

  @Override
  public List<WordPack> packs() {
    return packs.stream().filter(pack -> pack.selectableCategories() > 0).toList();
  }

  @Override
  public List<WordPack> allPacks() {
    return packs;
  }

  @Override
  public List<WordCategory> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    return offered.stream()
        .filter(category -> !excluded.contains(category.id()))
        .limit(count)
        .toList();
  }

  @Override
  public void markPlayed(String categoryId) {
    markedAsPlayed.add(categoryId);
  }
}
