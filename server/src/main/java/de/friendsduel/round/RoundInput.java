package de.friendsduel.round;

import org.jspecify.annotations.Nullable;

public record RoundInput(@Nullable String text, @Nullable Integer choice) {

  public static RoundInput none() {
    return new RoundInput(null, null);
  }
}
