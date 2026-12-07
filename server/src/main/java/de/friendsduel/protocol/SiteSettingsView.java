package de.friendsduel.protocol;

public record SiteSettingsView(boolean tmdbApiKeySet, boolean testRoundEnabled)
    implements ServerMessage {}
