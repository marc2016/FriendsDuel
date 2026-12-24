package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/**
 * The lead before a round, as server times: the wheel spins from spinsFrom until landsAt (equal
 * without a spin), then the next game is revealed until startsAt. landedPosition is the position in
 * the playlist the wheel lands on; roundType is missing while it is hidden from the viewer.
 */
public record LeadView(
    long spinsFrom,
    long landsAt,
    long startsAt,
    boolean spins,
    int landedPosition,
    int multiplier,
    @Nullable String roundType) {}
