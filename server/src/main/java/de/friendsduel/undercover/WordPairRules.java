package de.friendsduel.undercover;

import de.friendsduel.round.undercover.UndercoverWordText;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public final class WordPairRules {

  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int MAX_WORD_LENGTH = 40;

  private WordPairRules() {}

  public static List<String> violationsOf(WordPair pair) {
    List<String> violations = new ArrayList<>();
    if (pair.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (pair.civilian().isBlank()) {
      violations.add("Das Wort der Mehrheit fehlt.");
    }
    if (pair.undercover().isBlank()) {
      violations.add("Das Wort des Spions fehlt.");
    }
    if (pair.civilian().length() > MAX_WORD_LENGTH) {
      violations.add("Das Wort der Mehrheit hat mehr als %d Zeichen.".formatted(MAX_WORD_LENGTH));
    }
    if (pair.undercover().length() > MAX_WORD_LENGTH) {
      violations.add("Das Wort des Spions hat mehr als %d Zeichen.".formatted(MAX_WORD_LENGTH));
    }
    if (!pair.civilian().isBlank()
        && UndercoverWordText.normalized(pair.civilian())
            .equals(UndercoverWordText.normalized(pair.undercover()))) {
      violations.add("Die beiden Wörter sind gleich.");
    }
    if (!DIFFICULTIES.contains(pair.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(pair.difficulty()));
    }
    return violations;
  }
}
