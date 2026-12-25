package de.friendsduel.round;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * What a player sent with an action: typed text, the number of an offered choice and a duration in
 * whole milliseconds that the device measured itself, such as a reaction time. Each may be missing.
 */
public record RoundInput(
    @Nullable String text, @Nullable Integer choice, @Nullable Integer durationMillis) {

  public RoundInput(@Nullable String text, @Nullable Integer choice) {
    this(text, choice, null);
  }

  /** The typed text, for actions that make no sense without one. */
  public String requireText() {
    if (text == null) {
      throw new RejectionException("Bitte gib eine Antwort ein.");
    }
    return text;
  }

  public static RoundInput none() {
    return new RoundInput(null, null, null);
  }

  public static RoundInput measured(int durationMillis) {
    return new RoundInput(null, null, durationMillis);
  }
}
