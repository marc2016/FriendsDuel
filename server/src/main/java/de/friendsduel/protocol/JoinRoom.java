package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record JoinRoom(String code, String nickname, Team team) implements ClientMessage {}
