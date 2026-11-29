package de.friendsduel.protocol;

import de.friendsduel.room.RoomPhase;

public record RoomSummaryView(
    String code,
    RoomPhase phase,
    int players,
    int connectedPlayers,
    long openedAt,
    long lastActivityAt) {}
