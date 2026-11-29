package de.friendsduel.protocol;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(value = RoomView.class, name = "roomView"),
  @JsonSubTypes.Type(value = SeatGranted.class, name = "seatGranted"),
  @JsonSubTypes.Type(value = RoomFound.class, name = "roomFound"),
  @JsonSubTypes.Type(value = RoomLeft.class, name = "roomLeft"),
  @JsonSubTypes.Type(value = Rejected.class, name = "rejected"),
  @JsonSubTypes.Type(value = RemovedFromRoom.class, name = "removedFromRoom")
})
public sealed interface ServerMessage
    permits RoomView, SeatGranted, RoomFound, RoomLeft, Rejected, RemovedFromRoom {}
