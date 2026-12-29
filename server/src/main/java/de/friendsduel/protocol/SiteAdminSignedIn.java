package de.friendsduel.protocol;

/** The key with which this device returns to the admin area without signing in again. */
public record SiteAdminSignedIn(String key) implements ServerMessage {}
