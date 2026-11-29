package de.friendsduel.protocol;

import de.friendsduel.room.RoomPhase;
import java.util.List;

public record RoomView(
    String code,
    RoomPhase phase,
    List<TeamView> teams,
    List<PlaylistEntryView> playlist,
    List<RoundTypeView> roundTypes)
    implements ServerMessage {}
