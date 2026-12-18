package de.friendsduel.protocol;

/**
 * The answer to {@link SyncClock}, sent at once: the device's time from the question and the server
 * time when answering, in milliseconds since the epoch. From the round trip the device works out
 * the offset of its clock as with NTP.
 */
public record ClockSynced(double deviceTime, long serverTime) implements ServerMessage {}
