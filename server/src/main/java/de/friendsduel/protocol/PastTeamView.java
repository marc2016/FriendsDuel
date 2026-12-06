package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;

public record PastTeamView(Team team, String name, int score, List<String> nicknames) {}
