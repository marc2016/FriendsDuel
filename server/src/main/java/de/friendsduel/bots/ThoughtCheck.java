package de.friendsduel.bots;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Checks a reply of the language model before a bot uses it: it must not be empty or too long and
 * must not touch the topics left out of the games ({@code AGENTS.md}, "Game content"). A reply that
 * fails is dropped; the bot then moves without it.
 */
final class ThoughtCheck {

  static final int MAX_LENGTH = 400;

  // Word stems, matched at the start of a word, in lower case without umlauts.
  private static final Pattern LEFT_OUT =
      Pattern.compile(
          "\\b(holocaust|nazi|hitler|ss-|kz|konzentrationslager|auschwitz|genozid|voelkermord"
              + "|krieg|schlacht|terror|anschlag|bombe|attentat|diktat|tyrann|mord|moerder"
              + "|suizid|selbstmord|massaker|amoklauf|vergewaltig|folter|hinricht|stalin|mussolini"
              + "|pol pot|bin laden|kriegsverbrech|eroberer)");

  private ThoughtCheck() {}

  static Optional<String> checked(String reply) {
    String text = reply.strip();
    if (text.isEmpty() || text.length() > MAX_LENGTH || touchesLeftOutTopics(text)) {
      return Optional.empty();
    }
    return Optional.of(text);
  }

  static boolean touchesLeftOutTopics(String text) {
    String plain =
        Normalizer.normalize(
                text.toLowerCase(Locale.GERMAN)
                    .replace("ä", "ae")
                    .replace("ö", "oe")
                    .replace("ü", "ue")
                    .replace("ß", "ss"),
                Normalizer.Form.NFKD)
            .replaceAll("\\p{M}", "");
    return LEFT_OUT.matcher(plain).find();
  }
}
