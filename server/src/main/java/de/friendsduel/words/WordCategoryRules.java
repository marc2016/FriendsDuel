package de.friendsduel.words;

import de.friendsduel.words.WordCategory.Letter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

public final class WordCategoryRules {

  public static final List<String> ALLOWED_LETTERS =
      List.of(
          "A", "B", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "R", "S", "T",
          "U", "V", "W", "Z");
  private static final int MIN_ENTRIES = 3;
  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer", "zu wenig");

  private WordCategoryRules() {}

  public static boolean isPlayable(WordCategory category, String letter) {
    return category.letters().stream()
        .anyMatch(
            listed -> listed.letter().equals(letter) && listed.entries().size() >= MIN_ENTRIES);
  }

  public static List<String> violationsOf(WordCategory category) {
    List<String> violations = new ArrayList<>();
    if (category.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (category.name().isBlank()) {
      violations.add("Der Name fehlt.");
    }
    Set<String> seenLetters = new HashSet<>();
    for (Letter letter : category.letters()) {
      if (!seenLetters.add(letter.letter())) {
        violations.add("Der Buchstabe %s kommt mehrfach vor.".formatted(letter.letter()));
      }
      violations.addAll(violationsOf(letter));
    }
    if (category.letters().stream().allMatch(letter -> letter.entries().size() < MIN_ENTRIES)) {
      violations.add("Kein Buchstabe hat mindestens %d Einträge.".formatted(MIN_ENTRIES));
    }
    return violations;
  }

  private static List<String> violationsOf(Letter letter) {
    List<String> violations = new ArrayList<>();
    if (!ALLOWED_LETTERS.contains(letter.letter())) {
      violations.add(
          "Den Buchstaben %s gibt es nicht, erlaubt sind A bis Z ohne C, Q, X und Y."
              .formatted(letter.letter()));
    }
    if (!DIFFICULTIES.contains(letter.difficulty())) {
      violations.add(
          ("Die Schwierigkeit „%s“ bei %s gibt es nicht,"
                  + " erlaubt sind leicht, mittel, schwer und zu wenig.")
              .formatted(letter.difficulty(), letter.letter()));
    }
    violations.addAll(formViolationsOf(letter));
    return violations;
  }

  private static List<String> formViolationsOf(Letter letter) {
    List<String> violations = new ArrayList<>();
    String initial = letter.letter().toLowerCase(Locale.GERMAN);
    Map<String, String> formByNormalized = new HashMap<>();
    for (WordEntry entry : letter.entries()) {
      if (entry.id().isBlank()) {
        violations.add("„%s“ unter %s hat keine Kennung.".formatted(entry.text(), letter.letter()));
      }
      if (entry.text().isBlank()) {
        violations.add("Ein Eintrag unter %s hat keinen Text.".formatted(letter.letter()));
      }
      for (String form : formsOf(entry).toList()) {
        String normalized = WordText.normalized(form);
        if (!normalized.startsWith(initial)) {
          violations.add(
              "„%s“ unter %s beginnt nicht mit %s."
                  .formatted(form, letter.letter(), letter.letter()));
        }
        String earlier = formByNormalized.putIfAbsent(normalized, form);
        if (earlier != null) {
          violations.add(
              "„%s“ unter %s kommt schon als „%s“ vor.".formatted(form, letter.letter(), earlier));
        }
      }
    }
    return violations;
  }

  private static Stream<String> formsOf(WordEntry entry) {
    return Stream.concat(Stream.of(entry.text()), entry.variants().stream());
  }
}
