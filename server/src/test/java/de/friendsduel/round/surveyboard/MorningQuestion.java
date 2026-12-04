package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogQuestion;
import java.util.List;

final class MorningQuestion {

  static final CatalogQuestion QUESTION =
      new CatalogQuestion(
          "q-morning",
          "alltag-leute",
          "Nenne etwas, das man morgens als Erstes macht.",
          List.of(
              new CatalogAnswer("a1", "Wecker ausmachen", 31, List.of("Schlummertaste", "Snooze")),
              new CatalogAnswer("a2", "Toilette", 22, List.of("Klo", "WC")),
              new CatalogAnswer("a3", "Kaffee kochen", 17, List.of("Kaffee", "Kaffee trinken")),
              new CatalogAnswer("a4", "Aufs Handy schauen", 13, List.of("Handy", "Smartphone")),
              new CatalogAnswer("a5", "Zähne putzen", 8, List.of("Zähneputzen", "Zahnbürste")),
              new CatalogAnswer("a6", "Duschen", 5, List.of("Dusche", "Waschen"))));

  static final List<CatalogAnswer> BOARD = QUESTION.answers();

  private MorningQuestion() {}
}
