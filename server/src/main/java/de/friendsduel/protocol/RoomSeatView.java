package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record RoomSeatView(
    String nickname, Team team, boolean connected, boolean admin, boolean bot) {}
