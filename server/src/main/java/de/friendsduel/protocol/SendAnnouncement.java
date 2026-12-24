package de.friendsduel.protocol;

public record SendAnnouncement(String text) implements ClientMessage {}
