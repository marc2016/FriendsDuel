package de.friendsduel.round.majoritygame;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class MajorityAnswerText {

  private static final Pattern LEADING_ARTICLE = Pattern.compile("^(der|die|das|ein|eine) (?=.)");

  private MajorityAnswerText() {}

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
}
