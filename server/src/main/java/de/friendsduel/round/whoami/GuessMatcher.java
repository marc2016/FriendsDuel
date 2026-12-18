package de.friendsduel.round.whoami;

import java.util.List;

final class GuessMatcher {

  private GuessMatcher() {}

  static boolean matches(String guess, List<String> accepted) {
    String typed = GuessText.normalized(guess);
    return accepted.stream()
        .map(GuessText::normalized)
        .anyMatch(form -> distance(typed, form) <= allowedTypos(form.length()));
  }

  private static int allowedTypos(int length) {
    if (length < 5) {
      return 0;
    }
    return length < 10 ? 1 : 2;
  }

  // Damerau-Levenshtein as optimal string alignment: two swapped letters count as one typo.
  private static int distance(String from, String to) {
    int[][] distances = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) {
      distances[i][0] = i;
    }
    for (int j = 0; j <= to.length(); j++) {
      distances[0][j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      for (int j = 1; j <= to.length(); j++) {
        int substitution = from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1;
        distances[i][j] =
            Math.min(
                distances[i - 1][j - 1] + substitution,
                Math.min(distances[i - 1][j], distances[i][j - 1]) + 1);
        if (i > 1
            && j > 1
            && from.charAt(i - 1) == to.charAt(j - 2)
            && from.charAt(i - 2) == to.charAt(j - 1)) {
          distances[i][j] = Math.min(distances[i][j], distances[i - 2][j - 2] + 1);
        }
      }
    }
    return distances[from.length()][to.length()];
  }
}
