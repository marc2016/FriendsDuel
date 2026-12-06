package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

public record SignedIn(@Nullable String signInKey, String username, String nickname)
    implements ServerMessage {}
