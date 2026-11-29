package de.friendsduel.connection;

import de.friendsduel.room.Nickname;

public record SeatKey(
    String sessionKey, String roomCode, Nickname nickname, boolean ofRemovedPlayer) {}
