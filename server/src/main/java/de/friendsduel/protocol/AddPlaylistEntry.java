package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

public record AddPlaylistEntry(String roundType, @Nullable Map<String, Object> settings)
    implements ClientMessage {}
