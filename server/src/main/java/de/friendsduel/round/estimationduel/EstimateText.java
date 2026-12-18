package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationQuestionRules;
import de.friendsduel.room.RejectionException;
import java.util.regex.Pattern;

/** Reads a typed estimate: a whole number with points or spaces between thousands. */
final class EstimateText {

  private static final Pattern NUMBER = Pattern.compile("\\d+(?:[. \\u00a0\\u202f\\u2009]\\d+)*");
  private static final Pattern SEPARATORS = Pattern.compile("[. \\u00a0\\u202f\\u2009]");

  private EstimateText() {}

  static long valueOf(String text) {
    String trimmed = text.strip();
    if (!NUMBER.matcher(trimmed).matches()) {
      throw new RejectionException("Bitte gib eine ganze Zahl ein.");
    }
    String digits = SEPARATORS.matcher(trimmed).replaceAll("").replaceFirst("^0+(?=\\d)", "");
    if (digits.length() > 12 || Long.parseLong(digits) > EstimationQuestionRules.MAX_NUMBER) {
      throw new RejectionException("Die Zahl ist zu groß.");
    }
    return Long.parseLong(digits);
  }
}
