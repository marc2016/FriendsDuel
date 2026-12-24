package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * An entry of the playlist. A hidden entry (surprise, not started yet) is a face-down card: it
 * names only its multiplier, neither round type nor settings.
 */
public record PlaylistEntryView(
    @Nullable String roundType,
    @Nullable Map<String, Object> settings,
    int multiplier,
    boolean hidden) {}
