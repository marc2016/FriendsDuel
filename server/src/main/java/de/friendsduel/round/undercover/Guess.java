package de.friendsduel.round.undercover;

import org.jspecify.annotations.Nullable;

/** The guess of the unmasked spy; {@code text} is null when the spy did not guess in time. */
record Guess(@Nullable String text, boolean right, boolean accepted) {

  boolean counts() {
    return right || accepted;
  }

  Guess acceptedGuess() {
    return new Guess(text, right, true);
  }
}
