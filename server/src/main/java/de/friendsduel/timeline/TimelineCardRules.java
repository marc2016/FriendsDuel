package de.friendsduel.timeline;

import java.util.ArrayList;
import java.util.List;

public final class TimelineCardRules {

  static final int EARLIEST_YEAR = -5_000;
  static final int LATEST_YEAR = 2_100;
  static final int LONGEST_TITLE = 40;
  static final int LONGEST_EVENT = 50;
  static final int LONGEST_FACT = 140;

  private TimelineCardRules() {}

  /** The broken rules of a card; the pack is checked by the catalog's foreign key. */
  public static List<String> violationsOf(TimelineCard card) {
    List<String> violations = new ArrayList<>();
    checkText("Der Titel", card.title(), LONGEST_TITLE, violations);
    checkText("Das Ereignis", card.event(), LONGEST_EVENT, violations);
    checkText("Der Satz zur Auflösung", card.fact(), LONGEST_FACT, violations);
    checkText("Die Quelle", card.source(), Integer.MAX_VALUE, violations);
    checkText("Das Icon", card.icon(), Integer.MAX_VALUE, violations);
    // There is no year 0 between 1 BC and 1 AD.
    if (card.year() == 0 || card.year() < EARLIEST_YEAR || card.year() > LATEST_YEAR) {
      violations.add("Das Jahr %d ist nicht möglich.".formatted(card.year()));
    }
    return violations;
  }

  private static void checkText(String name, String text, int longest, List<String> violations) {
    if (text.isBlank()) {
      violations.add(name + " fehlt.");
    } else if (text.length() > longest) {
      violations.add("%s hat mehr als %d Zeichen.".formatted(name, longest));
    }
  }
}
