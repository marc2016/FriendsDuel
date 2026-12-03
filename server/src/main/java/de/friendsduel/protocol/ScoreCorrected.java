package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record ScoreCorrected(Team team, int amount) implements ServerMessage {}
