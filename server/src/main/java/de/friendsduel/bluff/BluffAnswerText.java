package de.friendsduel.bluff;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * An answer as the bluff quiz compares it: lower case, umlauts spelled out, no accents, no
 * punctuation, no leading article and no spaces.
 */
public final class BluffAnswerText {

  private static final Pattern LEADING_ARTICLE =
      Pattern.compile("^(der|die|das|den|dem|des|ein|eine|einen|einem|einer) (?=.)");

  private BluffAnswerText() {}

  public static String of(String typed) {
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
}
