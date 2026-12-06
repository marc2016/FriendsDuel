package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import org.jspecify.annotations.Nullable;

public record SaveProfile(String nickname, @Nullable Avatar avatar) implements ClientMessage {}
