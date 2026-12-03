package de.friendsduel.protocol;

import java.util.Map;

public record SetPlaylistEntrySettings(int position, Map<String, Object> settings)
    implements ClientMessage {}
