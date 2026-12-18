package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

/** Adds an entry at the position, or at the end without one. */
public record AddPlaylistEntry(
    String roundType, @Nullable Map<String, Object> settings, @Nullable Integer position)
    implements ClientMessage {}
