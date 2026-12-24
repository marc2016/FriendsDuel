package de.friendsduel.round.posterround;

import java.text.Normalizer;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Stream;

public final class TitleMatcher {

  private static final Pattern SUBTITLE = Pattern.compile(":| – | - ");
  private static final Pattern ACCENTS = Pattern.compile("\\p{M}");
  private static final Pattern NOT_LETTER_OR_DIGIT = Pattern.compile("[^a-z0-9]+");
  private static final Pattern LEADING_ARTICLE =
      Pattern.compile("^(der|die|das|ein|eine|the|a|an) ");

  private TitleMatcher() {}

  static boolean matches(String typed, String title, String originalTitle) {
    return matchesAny(typed, List.of(title, originalTitle));
  }

  /** Whether the typed text counts as one of the candidates, as a poster's title would. */
  public static boolean matchesAny(String typed, Collection<String> candidates) {
    String joinedTyped = joined(normalized(typed));
    return candidates.stream()
        .flatMap(TitleMatcher::withMainTitle)
        .map(candidate -> joined(normalized(candidate)))
        .anyMatch(candidate -> distance(joinedTyped, candidate) <= toleranceFor(candidate));
  }

  public static boolean mightBeTakenFor(
      String title, String otherTitle, String otherOriginalTitle) {
    return withMainTitle(title)
        .anyMatch(candidate -> matches(candidate, otherTitle, otherOriginalTitle));
  }

  private static Stream<String> withMainTitle(String title) {
    String mainTitle = SUBTITLE.split(title, 2)[0];
    return mainTitle.isBlank() ? Stream.of(title) : Stream.of(title, mainTitle);
  }

  private static String normalized(String text) {
    String withoutAccents =
        ACCENTS
            .matcher(Normalizer.normalize(withUmlautsWrittenOut(text), Normalizer.Form.NFD))
            .replaceAll("");
    String spaced = NOT_LETTER_OR_DIGIT.matcher(withoutAccents).replaceAll(" ").strip();
    return LEADING_ARTICLE.matcher(spaced).replaceFirst("");
  }

  private static String withUmlautsWrittenOut(String text) {
    return text.toLowerCase(Locale.ROOT)
        .replace("ä", "ae")
        .replace("ö", "oe")
        .replace("ü", "ue")
        .replace("ß", "ss");
  }

  private static String joined(String normalized) {
    return normalized.replace(" ", "");
  }

  private static int toleranceFor(String candidate) {
    if (candidate.length() < 6) {
      return 0;
    }
    return candidate.length() < 10 ? 1 : 2;
  }

  private static int distance(String from, String to) {
    int[] previous = new int[to.length() + 1];
    for (int j = 0; j <= to.length(); j++) {
      previous[j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      int[] current = new int[to.length() + 1];
      current[0] = i;
      for (int j = 1; j <= to.length(); j++) {
        int replaced = previous[j - 1] + (from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1);
        current[j] = Math.min(replaced, Math.min(previous[j], current[j - 1]) + 1);
      }
      previous = current;
    }
    return previous[to.length()];
  }
}
