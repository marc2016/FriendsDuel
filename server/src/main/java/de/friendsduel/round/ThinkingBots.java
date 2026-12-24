package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/** Helpers for the moves of thinking bots, shared by the round types they play. */
public final class ThinkingBots {

  /** How long a thinking bot seems to think before a move whose reply is already there. */
  public static final Duration THINKING = Duration.ofSeconds(3);

  /** How long a bot waits for the language model before it moves without it. */
  public static final Duration PATIENCE = Duration.ofSeconds(18);

  private ThinkingBots() {}

  /** The moment for a move with a reply: a little after the start, never after the latest. */
  public static Instant thoughtAt(BotLevel level, Instant start, Instant latest) {
    Instant at = start.plus(Duration.ofMillis((long) (THINKING.toMillis() * level.slowness())));
    return at.isAfter(latest) ? latest : at;
  }

  /** The moment for a move without a reply: once the bot gave up waiting, never after latest. */
  public static Instant giveUpAt(Instant start, Instant latest) {
    Instant at = start.plus(PATIENCE);
    return at.isAfter(latest) ? latest : at;
  }

  /**
   * The text after a label such as {@code FRAGE:} at the start of a line of the reply, without
   * quotes and full stops around it.
   */
  public static Optional<String> labelled(String reply, String label) {
    String prefix = label.toUpperCase(Locale.GERMAN) + ":";
    return reply
        .lines()
        .map(String::strip)
        .filter(line -> line.toUpperCase(Locale.GERMAN).startsWith(prefix))
        .map(line -> clean(line.substring(prefix.length())))
        .filter(text -> !text.isEmpty())
        .findFirst();
  }

  /** The lines of a reply with one entry each, without the numbers or dashes before them. */
  public static List<String> listed(String reply) {
    return reply
        .lines()
        .map(line -> clean(line.strip().replaceFirst("^(?:\\d{1,2}[.)]|[-*•])\\s+", "")))
        .filter(entry -> !entry.isEmpty())
        .toList();
  }

  /** The reply as one plain line, without quotes and a full stop at the end. */
  public static String clean(String text) {
    String line = text.strip().lines().findFirst().orElse("").strip();
    line = line.replaceAll("^[\"'„“»«*]+|[\"'“”»«*]+$", "").strip();
    return line.endsWith(".") && !line.endsWith("..") ? line.substring(0, line.length() - 1) : line;
  }

  /** Shortens a text to a length the round accepts, at a word if it can. */
  public static String shortened(String text, int maxLength) {
    if (text.length() <= maxLength) {
      return text;
    }
    String cut = text.substring(0, maxLength);
    int space = cut.lastIndexOf(' ');
    return (space > maxLength / 2 ? cut.substring(0, space) : cut).strip();
  }
}
