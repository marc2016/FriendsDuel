package de.friendsduel.wavelength;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

/** What a hint may not say: neither the words at the ends of the scale nor numbers. */
public final class HintRules {

  public static final int MAX_LENGTH = 60;
  private static final int SHORTEST_PART = 4;
  private static final Set<String> NUMBER_WORDS =
      Set.of(
          "null",
          "eins",
          "zwei",
          "drei",
          "vier",
          "fuenf",
          "sechs",
          "sieben",
          "acht",
          "neun",
          "zehn",
          "elf",
          "zwoelf",
          "zwanzig",
          "dreissig",
          "vierzig",
          "fuenfzig",
          "sechzig",
          "siebzig",
          "achtzig",
          "neunzig",
          "hundert");

  private HintRules() {}

  /** Why this hint may not be given on this scale, or nothing if it may. */
  public static Optional<String> problemWith(String hint, String left, String right) {
    if (hint.isBlank()) {
      return Optional.of("Bitte gib einen Hinweis ein.");
    }
    if (hint.length() > MAX_LENGTH) {
      return Optional.of("Der Hinweis ist zu lang.");
    }
    List<String> words = words(hint);
    if (words.isEmpty()) {
      return Optional.of("Dein Hinweis braucht mindestens ein Wort.");
    }
    if (hint.chars().anyMatch(Character::isDigit)
        || words.contains("prozent")
        || NUMBER_WORDS.containsAll(words)) {
      return Optional.of("Zahlen sind im Hinweis nicht erlaubt.");
    }
    for (String end : List.of(left, right)) {
      if (contains(words, words(end))) {
        return Optional.of("Dein Hinweis enthält „%s“.".formatted(end));
      }
    }
    return Optional.empty();
  }

  /** Lower case, umlauts spelled out, no accents, split at everything that is no letter. */
  static List<String> words(String text) {
    String spelledOut =
        text.toLowerCase(Locale.GERMAN)
            .replace("ä", "ae")
            .replace("ö", "oe")
            .replace("ü", "ue")
            .replace("ß", "ss");
    String plain =
        Normalizer.normalize(spelledOut, Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "")
            .replaceAll("[^\\p{L}\\p{N}]+", " ")
            .strip();
    return plain.isEmpty() ? List.of() : Arrays.asList(plain.split(" "));
  }

  // An end of several words counts as a whole; a single word also as a part of a compound.
  private static boolean contains(List<String> hint, List<String> end) {
    if (end.size() != 1) {
      return !end.isEmpty() && Collections.indexOfSubList(hint, end) >= 0;
    }
    String word = end.getFirst();
    return hint.stream()
        .anyMatch(said ->
            said.equals(word)
                || word.length() >= SHORTEST_PART
                    && (said.startsWith(word) || said.endsWith(word)));
  }
}
