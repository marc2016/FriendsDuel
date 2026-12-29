package de.friendsduel.protocol;

/** The room admin gives up the own place in the lobby and only runs the evening. */
public record StopPlaying() implements ClientMessage {}
