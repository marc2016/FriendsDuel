package de.friendsduel.round.confettibomb;

import java.util.Collections;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * One rule of the wires manual. The text for the readers and the solution both come from here.
 *
 * @param colour the colour the condition asks about, empty for conditions without one
 */
record WireRule(Condition condition, @Nullable BombColour colour, Cut cut) {

  enum Condition {
    MORE_THAN_ONE,
    EXACTLY_ONE,
    NONE,
    TOP_IS,
    BOTTOM_IS,
    NUMBER_EVEN,
    NUMBER_ODD,
    OTHERWISE
  }

  enum Cut {
    FIRST("Nimm den obersten Draht."),
    SECOND("Nimm den zweiten von oben."),
    THIRD("Nimm den mittleren Draht."),
    FOURTH("Nimm den zweiten von unten."),
    LAST("Nimm den untersten Draht."),
    TOP_OF_COLOUR("Nimm den obersten davon."),
    BOTTOM_OF_COLOUR("Nimm den untersten davon."),
    THE_ONE("Nimm genau diesen.");

    private final String german;

    Cut(String german) {
      this.german = german;
    }
  }

  boolean appliesTo(List<BombColour> wires, String serial) {
    int count = colour == null ? 0 : Collections.frequency(wires, colour);
    return switch (condition) {
      case MORE_THAN_ONE -> count > 1;
      case EXACTLY_ONE -> count == 1;
      case NONE -> count == 0;
      case TOP_IS -> wires.getFirst() == colour;
      case BOTTOM_IS -> wires.getLast() == colour;
      case NUMBER_EVEN -> lastDigit(serial) % 2 == 0;
      case NUMBER_ODD -> lastDigit(serial) % 2 == 1;
      case OTHERWISE -> true;
    };
  }

  private static int lastDigit(String serial) {
    return serial.charAt(serial.length() - 1) - '0';
  }

  /** The place of the wire to cut, counted from 0 at the top; only when the rule applies. */
  int wireIn(List<BombColour> wires) {
    return switch (cut) {
      case FIRST -> 0;
      case SECOND -> 1;
      case THIRD -> 2;
      case FOURTH -> 3;
      case LAST -> 4;
      case TOP_OF_COLOUR, THE_ONE -> wires.indexOf(colour);
      case BOTTOM_OF_COLOUR -> wires.lastIndexOf(colour);
    };
  }

  String when() {
    return switch (condition) {
      case MORE_THAN_ONE -> "Mehr als ein " + coloured("er") + " Draht?";
      case EXACTLY_ONE -> "Genau ein " + coloured("er") + " Draht?";
      case NONE -> "Kein " + coloured("er") + " Draht?";
      case TOP_IS -> "Ist der oberste Draht " + coloured("") + "?";
      case BOTTOM_IS -> "Ist der unterste Draht " + coloured("") + "?";
      case NUMBER_EVEN -> "Endet die Nummer auf 0, 2, 4, 6 oder 8?";
      case NUMBER_ODD -> "Endet die Nummer auf 1, 3, 5, 7 oder 9?";
      case OTHERWISE -> "Stimmt keine andere Regel?";
    };
  }

  String then() {
    return cut.german;
  }

  private String coloured(String ending) {
    return colour == null ? "" : colour.with(ending);
  }
}
