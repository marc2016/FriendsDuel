package de.friendsduel.protocol;

public record SettleReport(long id, boolean done) implements ClientMessage {}
