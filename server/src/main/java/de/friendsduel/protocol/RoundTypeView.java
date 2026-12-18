package de.friendsduel.protocol;

import java.util.Map;
import org.jspecify.annotations.Nullable;

public record RoundTypeView(
    String id,
    String name,
    Map<String, Object> defaultSettings,
    @Nullable Map<String, Object> settingsChoices,
    boolean offered,
    @Nullable String notOfferedReason,
    boolean botsCanPlay) {}
