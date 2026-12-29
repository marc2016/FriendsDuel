package de.friendsduel.protocol;

import de.friendsduel.room.RoomPhase;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * @param game the name of the running game, null outside of a round
 * @param others the nicknames of everyone else in the room
 * @param closable whether the account is the room admin
 */
public record RoomOfAccountView(
    String code,
    RoomPhase phase,
    @Nullable String game,
    List<String> others,
    long lastActivityAt,
    boolean closable) {}
