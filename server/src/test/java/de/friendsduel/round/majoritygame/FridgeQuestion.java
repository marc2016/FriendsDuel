package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.majority.MajorityQuestion;
import java.util.List;

final class FridgeQuestion {

  static final MajorityQuestion QUESTION =
      new MajorityQuestion(
          "maj-al-0001",
          "alltag",
          "Nenne etwas, das man im Kühlschrank fast immer hat.",
          "mittel",
          List.of(
              new LikelyAnswer("Milch", 30, List.of("Milchtüte", "Vollmilch", "H-Milch")),
              new LikelyAnswer("Butter", 22, List.of("Margarine", "Butterstück")),
              new LikelyAnswer("Käse", 12, List.of("Gouda", "Scheibenkäse", "Käsescheiben")),
              new LikelyAnswer("Eier", 8, List.of("Ei", "Hühnereier")),
              new LikelyAnswer("Wurst", 7, List.of("Aufschnitt", "Salami", "Wurstaufschnitt")),
              new LikelyAnswer("Joghurt", 5, List.of("Jogurt", "Joghurts", "Naturjoghurt")),
              new LikelyAnswer("Ketchup", 4, List.of("Tomatenketchup", "Ketschup"))));

  static final List<LikelyAnswer> LIKELY_ANSWERS = QUESTION.likelyAnswers();

  private FridgeQuestion() {}
}
