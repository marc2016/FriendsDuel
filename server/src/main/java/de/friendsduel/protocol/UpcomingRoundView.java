package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

/** The next round in the round break; hidden with surprises, then without game and settings. */
public record UpcomingRoundView(
    int number,
    int count,
    @Nullable String roundType,
    @Nullable Map<String, Object> settings,
    int multiplier,
    boolean hidden) {}
