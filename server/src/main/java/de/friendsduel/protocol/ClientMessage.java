package de.friendsduel.protocol;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(value = OpenRoom.class, name = "openRoom"),
  @JsonSubTypes.Type(value = FindRoom.class, name = "findRoom"),
  @JsonSubTypes.Type(value = JoinRoom.class, name = "joinRoom"),
  @JsonSubTypes.Type(value = ReturnToSeat.class, name = "returnToSeat"),
  @JsonSubTypes.Type(value = WatchRoom.class, name = "watchRoom"),
  @JsonSubTypes.Type(value = ChangeTeam.class, name = "changeTeam"),
  @JsonSubTypes.Type(value = LeaveRoom.class, name = "leaveRoom"),
  @JsonSubTypes.Type(value = RemovePlayer.class, name = "removePlayer"),
  @JsonSubTypes.Type(value = MovePlayer.class, name = "movePlayer"),
  @JsonSubTypes.Type(value = AddPlaylistEntry.class, name = "addPlaylistEntry"),
  @JsonSubTypes.Type(value = RemovePlaylistEntry.class, name = "removePlaylistEntry"),
  @JsonSubTypes.Type(value = MovePlaylistEntry.class, name = "movePlaylistEntry"),
  @JsonSubTypes.Type(value = SetMultiplier.class, name = "setMultiplier"),
  @JsonSubTypes.Type(value = StartMatch.class, name = "startMatch"),
  @JsonSubTypes.Type(value = Buzz.class, name = "buzz"),
  @JsonSubTypes.Type(value = ActInRound.class, name = "actInRound"),
  @JsonSubTypes.Type(value = DeclareReady.class, name = "declareReady"),
  @JsonSubTypes.Type(value = StartNextRound.class, name = "startNextRound"),
  @JsonSubTypes.Type(value = ReturnToLobby.class, name = "returnToLobby"),
  @JsonSubTypes.Type(value = PauseMatch.class, name = "pauseMatch"),
  @JsonSubTypes.Type(value = ResumeMatch.class, name = "resumeMatch"),
  @JsonSubTypes.Type(value = SkipRound.class, name = "skipRound"),
  @JsonSubTypes.Type(value = SetScore.class, name = "setScore"),
  @JsonSubTypes.Type(value = SignInAsSiteAdmin.class, name = "signInAsSiteAdmin"),
  @JsonSubTypes.Type(value = CloseRoom.class, name = "closeRoom")
})
public sealed interface ClientMessage
    permits OpenRoom,
        FindRoom,
        JoinRoom,
        ReturnToSeat,
        WatchRoom,
        ChangeTeam,
        LeaveRoom,
        RemovePlayer,
        MovePlayer,
        AddPlaylistEntry,
        RemovePlaylistEntry,
        MovePlaylistEntry,
        SetMultiplier,
        StartMatch,
        Buzz,
        ActInRound,
        DeclareReady,
        StartNextRound,
        ReturnToLobby,
        PauseMatch,
        ResumeMatch,
        SkipRound,
        SetScore,
        SignInAsSiteAdmin,
        CloseRoom {}
