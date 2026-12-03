package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record CorrectScore(Team team, int amount) implements ClientMessage {}
