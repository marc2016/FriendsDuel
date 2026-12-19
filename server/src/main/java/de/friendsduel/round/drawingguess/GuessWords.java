package de.friendsduel.round.drawingguess;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

// Compares typed text the way the survey board does: case, umlauts in both spellings, accents,
// punctuation, spaces and a leading article do not count.
public final class GuessWords {

  private static final Pattern LEADING_ARTICLE = Pattern.compile("^(der|die|das|ein|eine) (?=.)");

  private GuessWords() {}

  public static String words(String typed) {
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
    return LEADING_ARTICLE.matcher(spaced).replaceFirst("");
  }

  public static String together(String typed) {
    return words(typed).replace(" ", "");
  }
}
