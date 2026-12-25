package de.friendsduel.room;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * What a player is called. Characters nobody can see are left out, so that two names that look the
 * same are the same.
 */
public record Nickname(String value) {

  private static final int MIN_LENGTH = 2;
  private static final int MAX_LENGTH = 20;

  // Control and format characters, halves of characters and letters that show as nothing. The
  // joiner between two emoji (the first group) stays, because it makes one picture of them.
  private static final Pattern INVISIBLE =
      Pattern.compile(
          "([\\p{IsExtended_Pictographic}\\p{IsEmoji_Modifier}\\x{FE0F}]\\x{200D}"
              + "(?=\\p{IsExtended_Pictographic}))"
              + "|[\\p{Cc}\\p{Cf}\\p{Cs}\\p{Zl}\\p{Zp}"
              + "\\x{034F}\\x{115F}\\x{1160}\\x{17B4}\\x{17B5}\\x{2800}\\x{3164}\\x{FFA0}]");
  private static final Pattern SPACES = Pattern.compile("\\p{Zs}+");

  public Nickname {
    value = value == null ? "" : visible(value);
    if (value.length() < MIN_LENGTH || value.length() > MAX_LENGTH) {
      throw new RejectionException(
          "Der Spitzname muss %d bis %d Zeichen lang sein.".formatted(MIN_LENGTH, MAX_LENGTH));
    }
  }

  private static String visible(String value) {
    String seen =
        INVISIBLE.matcher(value).replaceAll(match -> match.group(1) == null ? "" : match.group(1));
    return SPACES.matcher(Normalizer.normalize(seen, Normalizer.Form.NFC)).replaceAll(" ").strip();
  }

  public boolean isSameAs(Nickname other) {
    return value.equalsIgnoreCase(other.value);
  }
}
