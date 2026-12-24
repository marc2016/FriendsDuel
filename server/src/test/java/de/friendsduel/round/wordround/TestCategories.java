package de.friendsduel.round.wordround;

import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordEntry;
import java.util.Arrays;
import java.util.List;

final class TestCategories {

  private TestCategories() {}

  static WordCategory category(String id, String name, Letter... letters) {
    return new WordCategory(id, "klassiker", name, name, List.of(letters));
  }

  static Letter letter(String letter, String... texts) {
    return new Letter(
        letter,
        "leicht",
        Arrays.stream(texts)
            .map(text -> new WordEntry(letter + "-" + text, text, List.of(), false))
            .toList());
  }

  static Letter likely(Letter letter) {
    return new Letter(
        letter.letter(),
        letter.difficulty(),
        letter.entries().stream()
            .map(entry -> new WordEntry(entry.id(), entry.text(), entry.variants(), true))
            .toList());
  }
}
