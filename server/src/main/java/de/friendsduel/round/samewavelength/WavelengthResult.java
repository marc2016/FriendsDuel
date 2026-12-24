package de.friendsduel.round.samewavelength;

import org.jspecify.annotations.Nullable;

/**
 * What a turn brought. {@code middle} is the average of the pointers, {@code null} if nobody set
 * one; {@code side} is where the target lies seen from it, {@code null} if it lies right there.
 */
public record WavelengthResult(
    @Nullable Integer middle, int points, @Nullable WavelengthSide side, int sidePoints) {}
