package de.friendsduel.protocol;

import de.friendsduel.room.EveningOrder;
import de.friendsduel.room.EveningPreview;
import de.friendsduel.room.GameChoice;
import de.friendsduel.room.RoomLook;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.ShowAdvance;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record RoomView(
    String code,
    RoomPhase phase,
    long serverTime,
    List<TeamView> teams,
    int maxPlayers,
    RoomLook look,
    EveningOrder order,
    EveningPreview preview,
    ShowAdvance advance,
    GameChoice choice,
    List<PlaylistEntryView> playlist,
    List<RoundTypeView> roundTypes,
    @Nullable VoteView vote,
    @Nullable MatchView match)
    implements ServerMessage {}
