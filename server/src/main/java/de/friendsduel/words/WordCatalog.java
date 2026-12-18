package de.friendsduel.words;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface WordCatalog {

  List<WordPack> packs();

  List<WordPack> allPacks();

  List<WordCategory> pick(Optional<String> pack, int count, Set<String> excluded);

  void markPlayed(String categoryId);
}
