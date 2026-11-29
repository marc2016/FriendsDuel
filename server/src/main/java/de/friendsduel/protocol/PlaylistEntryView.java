package de.friendsduel.protocol;

import java.util.Map;

public record PlaylistEntryView(String roundType, Map<String, Object> settings, int multiplier) {}
