package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import org.jspecify.annotations.Nullable;

public record SignedIn(
    @Nullable String signInKey, String username, String nickname, @Nullable Avatar avatar)
    implements ServerMessage {}
