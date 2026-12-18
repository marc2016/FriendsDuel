package de.friendsduel.protocol;

public record SiteSettingsView(
    boolean tmdbApiKeySet, boolean testRoundEnabled, boolean musicQuizEnabled)
    implements ServerMessage {}
