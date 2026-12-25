package de.friendsduel.places;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class MapPlaceRulesTest {

  @Test
  void aCompletePlaceBreaksNoRule() {
    assertThat(
            MapPlaceRules.violationsOf(
                place("Kassel", "Kassel", "Hessen", new MapPoint(51.3, 9.5), "Wikipedia")))
        .isEmpty();
  }

  @Test
  void everyBrokenRuleIsNamed() {
    assertThat(MapPlaceRules.violationsOf(place("", " ", "", new MapPoint(48.85, 2.35), "")))
        .containsExactly(
            "Die Aufgabe fehlt.",
            "Der Name des Ortes fehlt.",
            "Das Bundesland fehlt.",
            "Die Quelle fehlt.",
            "Der Ort liegt nicht auf der Karte.");
    assertThat(
            MapPlaceRules.violationsOf(
                place("x".repeat(81), "x", "x", new MapPoint(51.3, 9.5), "x")))
        .containsExactly("Die Aufgabe ist länger als 80 Zeichen.");
  }

  private static MapPlace place(
      String question, String answer, String region, MapPoint point, String source) {
    return new MapPlace("map-1", "staedte", question, answer, region, point, source);
  }
}
