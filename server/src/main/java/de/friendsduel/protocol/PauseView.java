package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;

public record PauseView(long since, List<Team> missingTeams, boolean forMissingTeam) {}
