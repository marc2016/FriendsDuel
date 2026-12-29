package de.friendsduel.protocol;

/**
 * The room admin changes to another game in a room without a playlist. In the lobby it stands
 * ready, during or after a game it is announced at once.
 */
public record ChangeGame(String game) implements ClientMessage {}
