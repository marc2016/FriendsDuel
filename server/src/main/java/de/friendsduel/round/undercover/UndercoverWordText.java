package de.friendsduel.round.undercover;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/** Normal form of clues, guesses and words: what is left when spelling does not count. */
public final class UndercoverWordText {

  private static final Pattern LEADING_ARTICLE = Pattern.compile("^(der|die|das|ein|eine) (?=.)");

  private UndercoverWordText() {}

  public static String normalized(String typed) {
    String spelledOut =
        typed
            .toLowerCase(Locale.GERMAN)
            .replace("ä", "ae")
            .replace("ö", "oe")
            .replace("ü", "ue")
            .replace("ß", "ss");
    String withoutAccents =
        Normalizer.normalize(spelledOut, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
    String spaced = withoutAccents.replaceAll("[^a-z0-9]+", " ").strip();
    return LEADING_ARTICLE.matcher(spaced).replaceFirst("").replace(" ", "");
  }

  /** Whether a clue gives away the word: its normal form contains the word's. */
  public static boolean contains(String clue, String word) {
    String normalWord = normalized(word);
    return !normalWord.isEmpty() && normalized(clue).contains(normalWord);
  }
}
