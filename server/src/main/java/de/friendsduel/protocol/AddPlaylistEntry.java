package de.friendsduel.protocol;

import java.util.Map;

public record AddPlaylistEntry(String roundType, Map<String, Object> settings)
    implements ClientMessage {}
