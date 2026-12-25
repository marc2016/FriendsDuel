package de.friendsduel.protocol;

public record SwitchContentEntry(String game, String entry, boolean enabled)
    implements ClientMessage {}
