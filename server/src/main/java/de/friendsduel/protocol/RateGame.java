package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/** The player rates the game that is just over with 1 to 5 stars, or not at all without stars. */
public record RateGame(@Nullable Integer stars) implements ClientMessage {}
