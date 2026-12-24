package de.friendsduel.protocol;

/** The admin area is closed to this device: it signed out or its account lost the role. */
public record SiteAdminSignedOut() implements ServerMessage {}
