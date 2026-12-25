package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * Corrects an entry, or adds one if no entry is named. The version is that of the entry shown last.
 */
public record SaveContentEntry(
    String game,
    @Nullable String entry,
    String pack,
    @Nullable String version,
    Map<String, Object> content)
    implements ClientMessage {}
