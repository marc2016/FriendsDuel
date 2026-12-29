package de.friendsduel.protocol;

import de.friendsduel.room.EveningOrder;
import de.friendsduel.room.EveningPreview;
import de.friendsduel.room.GameChoice;
import de.friendsduel.room.RatingSettings;
import de.friendsduel.room.RoomLook;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.ShowAdvance;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A room as one device sees it.
 *
 * @param directors who is in the room without playing
 * @param watched whether a spectator view, such as a television, shows the room as well
 * @param rating the game the player at this device can rate now
 */
public record RoomView(
    String code,
    RoomPhase phase,
    long serverTime,
    List<TeamView> teams,
    List<DirectorView> directors,
    int maxPlayers,
    RoomLook look,
    EveningOrder order,
    EveningPreview preview,
    ShowAdvance advance,
    GameChoice choice,
    RatingSettings ratings,
    List<PlaylistEntryView> playlist,
    List<RoundTypeView> roundTypes,
    boolean watched,
    @Nullable VoteView vote,
    @Nullable GameRatingView rating,
    @Nullable MatchView match)
    implements ServerMessage {

  /** The room at the given time of the server, on devices with or without a spectator view. */
  public RoomView shown(long atServerTime, boolean beingWatched) {
    return new RoomView(
        code,
        phase,
        atServerTime,
        teams,
        directors,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        ratings,
        playlist,
        roundTypes,
        beingWatched,
        vote,
        rating,
        match);
  }
}
