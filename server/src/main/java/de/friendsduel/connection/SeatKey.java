package de.friendsduel.connection;

import de.friendsduel.room.Nickname;
import de.friendsduel.signin.KeyHash;

/** The right to return to a seat; of the key itself only its {@link KeyHash} is kept. */
public record SeatKey(
    String sessionKeyHash, String roomCode, Nickname nickname, boolean ofRemovedPlayer) {}
