package de.friendsduel.protocol;

/**
 * A text of the site admin for everyone in a room.
 *
 * @param announcement true for an announcement to all rooms, false for what was done in this room
 */
public record NoticeFromSiteAdmin(String text, boolean announcement) implements ServerMessage {}
