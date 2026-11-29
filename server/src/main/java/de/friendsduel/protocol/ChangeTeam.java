package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record ChangeTeam(Team team) implements ClientMessage {}
