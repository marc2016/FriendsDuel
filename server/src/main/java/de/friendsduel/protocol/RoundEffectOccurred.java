package de.friendsduel.protocol;

import com.fasterxml.jackson.annotation.JsonTypeInfo;

public record RoundEffectOccurred(
    String roundType, @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type") Object effect)
    implements ServerMessage {}
