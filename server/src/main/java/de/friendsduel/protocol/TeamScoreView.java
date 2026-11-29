package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record TeamScoreView(Team team, String name, int points) {}
