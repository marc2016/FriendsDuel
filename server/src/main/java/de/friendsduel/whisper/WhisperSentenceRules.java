package de.friendsduel.whisper;

import java.util.ArrayList;
import java.util.List;

public final class WhisperSentenceRules {

  private static final int MAX_LENGTH = 60;

  private WhisperSentenceRules() {}

  public static List<String> violationsOf(WhisperSentence sentence) {
    List<String> violations = new ArrayList<>();
    if (sentence.sentence().isBlank()) {
      violations.add("Der Satz fehlt.");
    }
    if (sentence.sentence().length() > MAX_LENGTH) {
      violations.add("Der Satz ist länger als %d Zeichen.".formatted(MAX_LENGTH));
    }
    return violations;
  }
}
