package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record SetScore(Team team, int points) implements ClientMessage {}
