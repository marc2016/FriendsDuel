package de.friendsduel.geography;

import java.util.ArrayList;
import java.util.List;

/** The rules an entry must keep to before a round may draw it. */
public final class OutlineRules {

  public static final int LONGEST_NAME = 40;
  public static final int LONGEST_FACT = 120;

  private OutlineRules() {}

  public static List<String> violationsOf(OutlineEntry entry, OutlineMaps maps) {
    List<String> violations = new ArrayList<>();
    if (entry.name().isBlank() || entry.name().length() > LONGEST_NAME) {
      violations.add("Der Name fehlt oder ist länger als %d Zeichen.".formatted(LONGEST_NAME));
    }
    if (entry.accepted().isEmpty() || !entry.accepted().getFirst().equals(entry.name())) {
      violations.add("Die erste richtige Antwort muss der Name sein.");
    }
    if (entry.place().isBlank()) {
      violations.add("Der Ort fehlt.");
    }
    if (entry.fact().isBlank() || entry.fact().length() > LONGEST_FACT) {
      violations.add("Der Satz fehlt oder ist länger als %d Zeichen.".formatted(LONGEST_FACT));
    }
    if (maps.mapOf(entry.id()).isEmpty()) {
      violations.add("Die Karte fehlt.");
    }
    if (entry.kind() == OutlineKind.COUNTRY && maps.flagOf(entry.id()).isEmpty()) {
      violations.add("Die Flagge fehlt.");
    }
    return violations;
  }
}
