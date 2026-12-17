package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.majority.MajorityQuestion;
import java.util.List;

final class LaterQuestions {

  static final MajorityQuestion PET =
      new MajorityQuestion(
          "maj-al-0002",
          "alltag",
          "Nenne ein typisches Haustier.",
          "leicht",
          List.of(
              new LikelyAnswer("Hund", 40, List.of("Welpe")),
              new LikelyAnswer("Katze", 35, List.of("Kater", "Mieze")),
              new LikelyAnswer("Hamster", 8, List.of()),
              new LikelyAnswer("Kaninchen", 7, List.of("Hase")),
              new LikelyAnswer("Wellensittich", 5, List.of("Vogel"))));

  static final MajorityQuestion BREAKFAST =
      new MajorityQuestion(
          "maj-al-0003",
          "alltag",
          "Nenne etwas, das man zum Frühstück trinkt.",
          "leicht",
          List.of(
              new LikelyAnswer("Kaffee", 50, List.of("Espresso")),
              new LikelyAnswer("Tee", 20, List.of("Kräutertee")),
              new LikelyAnswer("Orangensaft", 15, List.of("O-Saft")),
              new LikelyAnswer("Milch", 8, List.of()),
              new LikelyAnswer("Kakao", 5, List.of("Kakaomilch"))));

  private LaterQuestions() {}
}
