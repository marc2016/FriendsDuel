package de.friendsduel.protocol;

import de.friendsduel.room.RoomPhase;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A room for the site admin, with nothing that is hidden from the players.
 *
 * @param game the round type of the running round, null outside of a round
 * @param round the number of the running or last round, 0 before the first
 */
public record RoomSummaryView(
    String code,
    RoomPhase phase,
    int players,
    int connectedPlayers,
    long openedAt,
    long lastActivityAt,
    @Nullable String game,
    int round,
    int rounds,
    boolean canBePaused,
    boolean canBeResumed,
    List<RoomSeatView> seats) {}
