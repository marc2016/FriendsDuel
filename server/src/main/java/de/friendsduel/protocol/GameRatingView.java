package de.friendsduel.protocol;

/** The game this player can rate now, until the given time of the server. */
public record GameRatingView(String roundType, long startedAt, long endsAt) {}
