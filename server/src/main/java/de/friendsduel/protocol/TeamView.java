package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;

public record TeamView(Team id, String name, List<PlayerView> players) {}
