package de.friendsduel.protocol;

public record MovePlaylistEntry(int from, int to) implements ClientMessage {}
