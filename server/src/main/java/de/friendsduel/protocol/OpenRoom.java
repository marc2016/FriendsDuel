package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record OpenRoom(String nickname, Team team) implements ClientMessage {}
