package de.friendsduel.protocol;

import java.util.Map;

public record RoundTypeView(String id, String name, Map<String, Object> defaultSettings) {}
