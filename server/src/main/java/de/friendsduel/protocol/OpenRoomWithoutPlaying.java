package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/**
 * Opens a room whose room admin only runs the evening, for example at the television.
 *
 * @param game the game in the playlist of a quick game; without one the playlist is empty
 */
public record OpenRoomWithoutPlaying(@Nullable String game) implements ClientMessage {}
