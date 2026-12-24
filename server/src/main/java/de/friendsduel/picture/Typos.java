package de.friendsduel.picture;

/** How many typos an answer may have: none in short words, one or two in longer ones. */
public final class Typos {

  private Typos() {}

  /** Whether an answer matches the accepted one, both already normalized. */
  public static boolean isAsGoodAs(String answer, String accepted) {
    return distance(answer, accepted) <= toleranceFor(accepted);
  }

  private static int toleranceFor(String accepted) {
    if (accepted.length() <= 5) {
      return 0;
    }
    return accepted.length() <= 9 ? 1 : 2;
  }

  private static int distance(String from, String to) {
    int[] previous = new int[to.length() + 1];
    for (int j = 0; j <= to.length(); j++) {
      previous[j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      int[] current = new int[to.length() + 1];
      current[0] = i;
      for (int j = 1; j <= to.length(); j++) {
        int replaced = previous[j - 1] + (from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1);
        current[j] = Math.min(replaced, Math.min(previous[j], current[j - 1]) + 1);
      }
      previous = current;
    }
    return previous[to.length()];
  }
}
