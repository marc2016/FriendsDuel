package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingTerm;
import java.util.List;

final class Terms {

  static final DrawingTerm LEUCHTTURM =
      new DrawingTerm(
          "draw-ge-0001",
          "gegenstaende",
          "Leuchtturm",
          "mittel",
          List.of("Leuchttürme", "Leuchtfeuer"),
          List.of("Turm", "Rakete", "Kerze"));
  static final DrawingTerm HUND =
      new DrawingTerm(
          "draw-ti-0001", "tiere", "Hund", "leicht", List.of("Hunde"), List.of("Wolf", "Fuchs"));
  static final DrawingTerm DRACHE =
      new DrawingTerm("draw-ti-0099", "tiere", "Drache", "mittel", List.of(), List.of("Drachen"));
  static final DrawingTerm KATZE =
      new DrawingTerm("draw-ti-0002", "tiere", "Katze", "leicht", List.of("Kater"), List.of());
  static final DrawingTerm APFEL =
      new DrawingTerm("draw-es-0001", "essen", "Apfel", "leicht", List.of("Äpfel"), List.of());
  static final DrawingTerm BIRNE =
      new DrawingTerm("draw-es-0004", "essen", "Birne", "leicht", List.of(), List.of());
  static final DrawingTerm KAKTUS =
      new DrawingTerm("draw-fr-0072", "freizeit", "Kaktus", "leicht", List.of(), List.of());
  static final DrawingTerm SCHAF =
      new DrawingTerm("draw-ti-0011", "tiere", "Schaf", "leicht", List.of(), List.of());

  private Terms() {}
}
