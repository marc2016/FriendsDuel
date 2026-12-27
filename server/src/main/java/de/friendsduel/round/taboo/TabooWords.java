package de.friendsduel.round.taboo;

import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import java.text.Normalizer;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/** Checks typed hints against the words of a card and recognises right guesses. */
public final class TabooWords {

  private static final int SHORTEST_PART = 4;
  private static final Pattern LEADING_ARTICLE = Pattern.compile("^(der|die|das|ein|eine) (?=.)");

  private TabooWords() {}

  /** Lower case, umlauts spelled out, no accents, words separated by single spaces. */
  public static String normalized(String text) {
    String spelledOut =
        text.toLowerCase(Locale.GERMAN)
            .replace("ä", "ae")
            .replace("ö", "oe")
            .replace("ü", "ue")
            .replace("ß", "ss");
    String withoutAccents =
        Normalizer.normalize(spelledOut, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
    return withoutAccents.replaceAll("[^a-z0-9]+", " ").strip();
  }

  /**
   * Why a hint may not be sent for this card, or nothing if it may. A hit on the term goes before a
   * hit on a forbidden word, and that before a hit on a part of the term.
   */
  public static Optional<String> problemWith(String hint, TabooCard card) {
    List<String> words = words(hint);
    Stream<String> termForms = Stream.concat(Stream.of(card.term()), card.variants().stream());
    if (termForms.anyMatch(form -> contains(words, form))) {
      return Optional.of("Dein Hinweis enthält den Begriff.");
    }
    Optional<String> forbiddenWord =
        card.forbidden().stream()
            .filter(forbidden -> formsOf(forbidden).anyMatch(form -> contains(words, form)))
            .findFirst()
            .map(forbidden ->
                "Dein Hinweis enthält das verbotene Wort „%s“.".formatted(forbidden.word()));
    if (forbiddenWord.isEmpty()
        && card.termParts().stream().anyMatch(part -> contains(words, part))) {
      return Optional.of("Dein Hinweis enthält einen Teil des Begriffs.");
    }
    return forbiddenWord;
  }

  /** Whether a guess names the term or one of its variants, allowing for typos by length. */
  public static boolean isRightGuess(String guess, TabooCard card) {
    String typed = guessText(guess);
    return Stream.concat(Stream.of(card.term()), card.variants().stream())
        .map(TabooWords::guessText)
        .anyMatch(form -> distance(typed, form) <= allowedTypos(form.length()));
  }

  private static Stream<String> formsOf(ForbiddenWord forbidden) {
    return Stream.concat(Stream.of(forbidden.word()), forbidden.forms().stream());
  }

  private static List<String> words(String text) {
    String normalized = normalized(text);
    return normalized.isEmpty() ? List.of() : Arrays.asList(normalized.split(" "));
  }

  private static boolean contains(List<String> hint, String form) {
    List<String> parts = words(form);
    if (parts.isEmpty()) {
      return false;
    }
    if (parts.size() > 1) {
      return Collections.indexOfSubList(hint, parts) >= 0
          || containsWord(hint, String.join("", parts));
    }
    return containsWord(hint, parts.getFirst());
  }

  private static boolean containsWord(List<String> hint, String form) {
    return hint.stream()
        .anyMatch(word ->
            word.equals(form)
                || form.length() >= SHORTEST_PART
                    && (word.startsWith(form) || word.endsWith(form)));
  }

  private static String guessText(String text) {
    return LEADING_ARTICLE.matcher(normalized(text)).replaceFirst("").replace(" ", "");
  }

  private static int allowedTypos(int length) {
    if (length < 6) {
      return 0;
    }
    return length < 10 ? 1 : 2;
  }

  // Damerau-Levenshtein as optimal string alignment: two swapped letters count as one typo.
  private static int distance(String from, String to) {
    int[][] distances = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) {
      distances[i][0] = i;
    }
    for (int j = 0; j <= to.length(); j++) {
      distances[0][j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      for (int j = 1; j <= to.length(); j++) {
        int substitution = from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1;
        distances[i][j] =
            Math.min(
                distances[i - 1][j - 1] + substitution,
                Math.min(distances[i - 1][j], distances[i][j - 1]) + 1);
        if (i > 1
            && j > 1
            && from.charAt(i - 1) == to.charAt(j - 2)
            && from.charAt(i - 2) == to.charAt(j - 1)) {
          distances[i][j] = Math.min(distances[i][j], distances[i - 2][j - 2] + 1);
        }
      }
    }
    return distances[from.length()][to.length()];
  }
}
