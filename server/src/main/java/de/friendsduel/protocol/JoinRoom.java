package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

public record JoinRoom(String code, String nickname, Team team, @Nullable Avatar avatar)
    implements ClientMessage {}
