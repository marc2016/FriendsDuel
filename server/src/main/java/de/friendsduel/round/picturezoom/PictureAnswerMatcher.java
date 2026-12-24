package de.friendsduel.round.picturezoom;

import de.friendsduel.picture.PictureAnswerText;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.Typos;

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
            .anyMatch(accepted -> Typos.isAsGoodAs(answer, accepted));
    return right ? Match.RIGHT : Match.WRONG;
  }
}
