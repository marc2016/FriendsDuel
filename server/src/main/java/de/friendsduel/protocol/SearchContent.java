package de.friendsduel.protocol;

import de.friendsduel.content.ContentState;
import org.jspecify.annotations.Nullable;

public record SearchContent(
    @Nullable String text,
    @Nullable String game,
    @Nullable String pack,
    @Nullable ContentState state,
    int limit)
    implements ClientMessage {}
