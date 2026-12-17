package de.friendsduel.round.majoritygame;

import org.jspecify.annotations.Nullable;

public record MajorityGameSettings(
    int questions, @Nullable String pack, int secondsToAnswer, int points) {}
