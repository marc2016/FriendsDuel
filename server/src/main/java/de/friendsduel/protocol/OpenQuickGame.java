package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/**
 * Opens a room with one game in the playlist. With a number of bots the game starts at once,
 * without one the room waits in the lobby for the friends.
 */
public record OpenQuickGame(
    String nickname, Team team, @Nullable Avatar avatar, String game, @Nullable Integer bots)
    implements ClientMessage {}
