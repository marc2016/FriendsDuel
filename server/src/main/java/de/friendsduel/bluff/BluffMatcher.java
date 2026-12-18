package de.friendsduel.bluff;

import java.util.Collection;

/**
 * Decides whether two answers are nearly equal: equal once evened out, or within one typo when the
 * shorter of them has at least 5 characters, within two from 10 characters.
 */
public final class BluffMatcher {

  private BluffMatcher() {}

  public static boolean nearlyEqual(String first, String second) {
    String one = BluffAnswerText.of(first);
    String other = BluffAnswerText.of(second);
    if (one.equals(other)) {
      return true;
    }
    int shorter = Math.min(one.length(), other.length());
    if (shorter < 5) {
      return false;
    }
    return distance(one, other) <= (shorter >= 10 ? 2 : 1);
  }

  public static boolean nearlyEqualToAny(String answer, Collection<String> others) {
    return others.stream().anyMatch(other -> nearlyEqual(answer, other));
  }

  /** The Damerau-Levenshtein distance with adjacent swaps (optimal string alignment). */
  static int distance(String from, String to) {
    int[][] d = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) {
      d[i][0] = i;
    }
    for (int j = 0; j <= to.length(); j++) {
      d[0][j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      for (int j = 1; j <= to.length(); j++) {
        int cost = from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1), d[i - 1][j - 1] + cost);
        if (i > 1
            && j > 1
            && from.charAt(i - 1) == to.charAt(j - 2)
            && from.charAt(i - 2) == to.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[from.length()][to.length()];
  }
}
