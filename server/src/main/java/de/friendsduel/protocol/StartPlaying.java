package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/** Someone who only ran the evening takes a place in the lobby. */
public record StartPlaying(String nickname, Team team, @Nullable Avatar avatar)
    implements ClientMessage {}
