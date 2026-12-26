package de.friendsduel.speech;

import java.util.regex.Pattern;

/** Makes an answer out of what a player said, as they would have typed it. */
final class SpokenText {

  private static final int CASE = Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE;
  private static final String END_OF_WORD = "(?![\\p{L}\\p{N}])";

  // Descriptions of sounds in brackets, and the credits that Whisper makes up out of silence.
  private static final Pattern NOT_SPOKEN =
      Pattern.compile("\\[[^\\]]*]|\\*[^*]*\\*|(?:Untertitel|Copyright)\\b.*", CASE);

  private static final Pattern HESITATION =
      Pattern.compile(
          "(?<![\\p{L}\\p{N}])(?:ä+h*m*|ö+h*m+|öh+|hm+|e+hm+)" + END_OF_WORD + "[,.…]*", CASE);

  // Only at the start, and single words only with a comma, because they may belong to an answer:
  // "Also sprach Zarathustra" is a title.
  private static final Pattern LEAD_IN =
      Pattern.compile(
          "^(?:(?:(?:also|vielleicht|naja|na ja)\\s*[,.…:]+"
              + "|(?:ich sag(?:e)? mal|ich sage|ich glaube|ich würde sagen)"
              + END_OF_WORD
              + "[,.…:]*)\\s*)+(?=\\S)",
          CASE);

  private static final Pattern QUOTES = Pattern.compile("[\"„“”«»]");
  private static final Pattern EDGES = Pattern.compile("^[\\s,.…:;–-]+|[\\s,.…:;!?–-]+$");
  private static final Pattern SPACES = Pattern.compile("\\s+");

  private SpokenText() {}

  /** The answer, empty if nothing usable was said. */
  static String answerIn(String transcript) {
    String text = NOT_SPOKEN.matcher(transcript).replaceAll(" ");
    text = QUOTES.matcher(text).replaceAll("");
    text = trimmed(HESITATION.matcher(text).replaceAll(" "));
    return trimmed(LEAD_IN.matcher(text).replaceFirst(""));
  }

  private static String trimmed(String text) {
    return EDGES.matcher(SPACES.matcher(text).replaceAll(" ")).replaceAll("");
  }
}
