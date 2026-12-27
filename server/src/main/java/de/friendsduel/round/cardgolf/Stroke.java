package de.friendsduel.round.cardgolf;

import de.friendsduel.round.RoundInput;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The card at this place of the hand brings the ball to this field. */
record Stroke(int place, Field to) {

  private static final Pattern TEXT = Pattern.compile("(\\d) (\\d{1,2}) (\\d{1,2})");

  /** Reads {@code <place in the hand> <column> <row>}. */
  static Optional<Stroke> in(RoundInput input) {
    if (input.text() == null) {
      return Optional.empty();
    }
    Matcher text = TEXT.matcher(input.text());
    return text.matches()
        ? Optional.of(
            new Stroke(
                Integer.parseInt(text.group(1)),
                new Field(Integer.parseInt(text.group(2)), Integer.parseInt(text.group(3)))))
        : Optional.empty();
  }

  String text() {
    return "%d %d %d".formatted(place, to.column(), to.row());
  }
}
