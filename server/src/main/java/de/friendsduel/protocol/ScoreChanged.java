package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record ScoreChanged(Team team, int points) implements ServerMessage {}
