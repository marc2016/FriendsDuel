package de.friendsduel.round.undercover;

import java.util.List;

/** Whether the unmasked spy guessed the word of the majority. */
final class GuessCheck {

  private static final List<String> PLURAL_ENDINGS = List.of("nen", "en", "er", "e", "n", "s");
  private static final int MIN_STEM = 3;
  private static final int MIN_LENGTH_FOR_A_TYPO = 5;

  private GuessCheck() {}

  static boolean isRight(String guess, String word) {
    String guessed = UndercoverWordText.normalized(guess);
    String wanted = UndercoverWordText.normalized(word);
    if (guessed.isEmpty()) {
      return false;
    }
    return guessed.equals(wanted)
        || isPluralOf(guessed, wanted)
        || isPluralOf(wanted, guessed)
        || (wanted.length() >= MIN_LENGTH_FOR_A_TYPO && distance(guessed, wanted) <= 1);
  }

  private static boolean isPluralOf(String longer, String shorter) {
    return shorter.length() >= MIN_STEM
        && PLURAL_ENDINGS.stream().anyMatch(ending -> longer.equals(shorter + ending));
  }

  /** Damerau-Levenshtein distance (optimal string alignment). */
  static int distance(String a, String b) {
    int[][] d = new int[a.length() + 1][b.length() + 1];
    for (int i = 0; i <= a.length(); i++) {
      d[i][0] = i;
    }
    for (int j = 0; j <= b.length(); j++) {
      d[0][j] = j;
    }
    for (int i = 1; i <= a.length(); i++) {
      for (int j = 1; j <= b.length(); j++) {
        int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1), d[i - 1][j - 1] + cost);
        if (i > 1
            && j > 1
            && a.charAt(i - 1) == b.charAt(j - 2)
            && a.charAt(i - 2) == b.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length()][b.length()];
  }
}
