package de.friendsduel.round.posterround;

import org.jspecify.annotations.Nullable;

public record PosterRoundView(
    PosterPhase phase,
    int posterNumber,
    int posterCount,
    @Nullable String imageUrl,
    int stage,
    @Nullable PosterReveal revealMode,
    int pointsNow,
    @Nullable PosterSolution solution) {}
