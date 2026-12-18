package de.friendsduel.round.wordround;

import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategoryRules;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

final class LetterDraw {

  private LetterDraw() {}

  static List<String> drawn(List<WordCategory> categories, int count, long seed) {
    if (categories.isEmpty()) {
      return List.of();
    }
    List<String> playable =
        new ArrayList<>(
            WordCategoryRules.ALLOWED_LETTERS.stream()
                .filter(letter ->
                    categories.stream()
                        .allMatch(category -> WordCategoryRules.isPlayable(category, letter)))
                .toList());
    Collections.shuffle(playable, new Random(seed));
    return playable.stream().limit(count).toList();
  }
}
