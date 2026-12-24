package de.friendsduel.protocol;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(value = RoomView.class, name = "roomView"),
  @JsonSubTypes.Type(value = GameCatalog.class, name = "gameCatalog"),
  @JsonSubTypes.Type(value = SeatGranted.class, name = "seatGranted"),
  @JsonSubTypes.Type(value = RoomFound.class, name = "roomFound"),
  @JsonSubTypes.Type(value = RoomLeft.class, name = "roomLeft"),
  @JsonSubTypes.Type(value = Rejected.class, name = "rejected"),
  @JsonSubTypes.Type(value = RemovedFromRoom.class, name = "removedFromRoom"),
  @JsonSubTypes.Type(value = RoundEffectOccurred.class, name = "roundEffect"),
  @JsonSubTypes.Type(value = ScoreChanged.class, name = "scoreChanged"),
  @JsonSubTypes.Type(value = ScoreCorrected.class, name = "scoreCorrected"),
  @JsonSubTypes.Type(value = RoundStarted.class, name = "roundStarted"),
  @JsonSubTypes.Type(value = EveningFinished.class, name = "eveningFinished"),
  @JsonSubTypes.Type(value = Waved.class, name = "waved"),
  @JsonSubTypes.Type(value = RoomDeleted.class, name = "roomDeleted"),
  @JsonSubTypes.Type(value = RoomOverview.class, name = "roomOverview"),
  @JsonSubTypes.Type(value = RoomClosed.class, name = "roomClosed"),
  @JsonSubTypes.Type(value = SignedIn.class, name = "signedIn"),
  @JsonSubTypes.Type(value = SignedOut.class, name = "signedOut"),
  @JsonSubTypes.Type(value = ProfileView.class, name = "profileView"),
  @JsonSubTypes.Type(value = SeatMovedAway.class, name = "seatMovedAway"),
  @JsonSubTypes.Type(value = LeaderboardView.class, name = "leaderboardView"),
  @JsonSubTypes.Type(value = AccountOverview.class, name = "accountOverview"),
  @JsonSubTypes.Type(value = SiteSettingsView.class, name = "siteSettingsView"),
  @JsonSubTypes.Type(value = AiProvidersView.class, name = "aiProvidersView"),
  @JsonSubTypes.Type(value = ClockSynced.class, name = "clockSynced")
})
public sealed interface ServerMessage
    permits RoomView,
        GameCatalog,
        SeatGranted,
        RoomFound,
        RoomLeft,
        Rejected,
        RemovedFromRoom,
        RoundEffectOccurred,
        ScoreChanged,
        ScoreCorrected,
        RoundStarted,
        EveningFinished,
        Waved,
        RoomDeleted,
        RoomOverview,
        RoomClosed,
        SignedIn,
        SignedOut,
        ProfileView,
        SeatMovedAway,
        LeaderboardView,
        AccountOverview,
        SiteSettingsView,
        AiProvidersView,
        ClockSynced {}
