package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/** A game that can be voted for; without its votes while the count is secret. */
public record VoteCandidateView(String roundType, @Nullable Integer votes) {}
