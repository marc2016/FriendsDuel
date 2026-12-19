package de.friendsduel.protocol;

import de.friendsduel.round.Lineup;
import java.util.Map;
import org.jspecify.annotations.Nullable;

public record RoundTypeView(
    String id,
    String name,
    String description,
    Lineup lineup,
    int minutes,
    Map<String, Object> defaultSettings,
    @Nullable Map<String, Object> settingsChoices,
    boolean offered,
    @Nullable String notOfferedReason,
    boolean botsCanPlay,
    boolean thinkingBotsCanPlay) {}
