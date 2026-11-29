package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record MovePlayer(String nickname, Team team) implements ClientMessage {}
