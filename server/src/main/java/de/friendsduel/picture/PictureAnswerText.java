package de.friendsduel.picture;

import java.text.Normalizer;
import java.util.Collection;
import java.util.Locale;
import java.util.regex.Pattern;

/** The form answers are compared in: no case, umlauts written out, no accents, no article. */
public final class PictureAnswerText {

  private static final Pattern ACCENTS = Pattern.compile("\\p{M}");
  private static final Pattern NOT_LETTER_OR_DIGIT = Pattern.compile("[^a-z0-9]+");
  private static final Pattern LEADING_ARTICLE =
      Pattern.compile("^(der|die|das|ein|eine|einen|the|a|an) ");

  private PictureAnswerText() {}

  public static String normalized(String text) {
    String lower =
        text.toLowerCase(Locale.ROOT)
            .replace("ä", "ae")
            .replace("ö", "oe")
            .replace("ü", "ue")
            .replace("ß", "ss");
    String withoutAccents =
        ACCENTS.matcher(Normalizer.normalize(lower, Normalizer.Form.NFD)).replaceAll("");
    String spaced = NOT_LETTER_OR_DIGIT.matcher(withoutAccents).replaceAll(" ").strip();
    return LEADING_ARTICLE.matcher(spaced).replaceFirst("").replace(" ", "");
  }

  static boolean containsNormalized(Collection<String> answers, String answer) {
    String wanted = normalized(answer);
    return answers.stream().map(PictureAnswerText::normalized).anyMatch(wanted::equals);
  }
}
