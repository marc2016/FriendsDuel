package de.friendsduel.protocol;

/** Someone in the room who does not play, such as the room admin at the television. */
public record DirectorView(String nickname, boolean admin, boolean self, boolean connected) {}
