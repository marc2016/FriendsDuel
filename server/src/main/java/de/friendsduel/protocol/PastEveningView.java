package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import de.friendsduel.stats.Outcome;
import java.util.List;

public record PastEveningView(
    String evening, long finishedAt, Team ownTeam, Outcome outcome, List<PastTeamView> teams) {}
