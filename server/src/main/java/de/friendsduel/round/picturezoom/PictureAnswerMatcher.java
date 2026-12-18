package de.friendsduel.round.picturezoom;

import de.friendsduel.picture.PictureAnswerText;
import de.friendsduel.picture.PictureEntry;

final class PictureAnswerMatcher {

  enum Match {
    RIGHT,
    TOO_GENERAL,
    WRONG
  }

  private PictureAnswerMatcher() {}

  // Too general answers and known confusions are checked exactly before the right answers with
  // their tolerance for typos, so that a confusion never slips through as a typo.
  static Match match(String typed, PictureEntry picture) {
    String answer = PictureAnswerText.normalized(typed);
    if (answer.isEmpty()) {
      return Match.WRONG;
    }
    if (picture.tooGeneral().stream().map(PictureAnswerText::normalized).anyMatch(answer::equals)) {
      return Match.TOO_GENERAL;
    }
    if (picture.confusions().stream().map(PictureAnswerText::normalized).anyMatch(answer::equals)) {
      return Match.WRONG;
    }
    boolean right =
        picture.accepted().stream()
            .map(PictureAnswerText::normalized)
            .anyMatch(accepted -> distance(answer, accepted) <= toleranceFor(accepted));
    return right ? Match.RIGHT : Match.WRONG;
  }

  static int toleranceFor(String accepted) {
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
