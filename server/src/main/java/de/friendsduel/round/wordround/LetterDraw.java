package de.friendsduel.round.wordround;

import de.friendsduel.words.WordCategory;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

final class LetterDraw {

  private static final List<String> LETTERS =
      List.of(
          "A", "B", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "R", "S", "T",
          "U", "V", "W", "Z");
  private static final int MIN_ENTRIES = 3;

  private LetterDraw() {}

  static List<String> drawn(List<WordCategory> categories, int count, long seed) {
    List<String> playable =
        new ArrayList<>(
            LETTERS.stream()
                .filter(letter ->
                    categories.stream().allMatch(category -> isPlayable(category, letter)))
                .toList());
    Collections.shuffle(playable, new Random(seed));
    return playable.stream().limit(count).toList();
  }

  private static boolean isPlayable(WordCategory category, String letter) {
    return category.letters().stream()
        .anyMatch(
            listed -> listed.letter().equals(letter) && listed.entries().size() >= MIN_ENTRIES);
  }
}
