package de.friendsduel.protocol;

public record SiteSettingsView(boolean testRoundEnabled) implements ServerMessage {}
