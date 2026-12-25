package de.friendsduel.places;

import java.util.ArrayList;
import java.util.List;

public final class MapPlaceRules {

  /** A longer text does not fit above the map on a phone. */
  static final int LONGEST_QUESTION = 80;

  private MapPlaceRules() {}

  /** The broken rules of a place; the pack is checked by the catalog's foreign key. */
  public static List<String> violationsOf(MapPlace place) {
    List<String> violations = new ArrayList<>();
    if (place.question().isBlank()) {
      violations.add("Die Aufgabe fehlt.");
    }
    if (place.question().length() > LONGEST_QUESTION) {
      violations.add("Die Aufgabe ist länger als %d Zeichen.".formatted(LONGEST_QUESTION));
    }
    if (place.answer().isBlank()) {
      violations.add("Der Name des Ortes fehlt.");
    }
    if (place.region().isBlank()) {
      violations.add("Das Bundesland fehlt.");
    }
    if (place.source().isBlank()) {
      violations.add("Die Quelle fehlt.");
    }
    if (!place.point().isOnTheMap()) {
      violations.add("Der Ort liegt nicht auf der Karte.");
    }
    return violations;
  }
}
