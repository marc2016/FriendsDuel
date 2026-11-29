package de.friendsduel.protocol;

import java.util.Map;

public record UpcomingRoundView(
    int number, int count, String roundType, Map<String, Object> settings, int multiplier) {}
