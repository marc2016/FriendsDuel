package de.friendsduel.protocol;

/**
 * A device asks for the server time to set its clock by it. It sends its own time when sending, in
 * milliseconds since the epoch, and gets it back unchanged with the answer.
 */
public record SyncClock(double deviceTime) implements ClientMessage {}
