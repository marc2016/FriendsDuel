package de.friendsduel.protocol;

import de.friendsduel.room.RoomPhase;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record RoomView(
    String code,
    RoomPhase phase,
    long serverTime,
    List<TeamView> teams,
    int maxPlayers,
    List<PlaylistEntryView> playlist,
    List<RoundTypeView> roundTypes,
    @Nullable MatchView match)
    implements ServerMessage {}
