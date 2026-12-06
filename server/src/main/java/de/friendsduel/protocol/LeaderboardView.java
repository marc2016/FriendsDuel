package de.friendsduel.protocol;

import java.util.List;

public record LeaderboardView(List<LeaderboardEntryView> entries) implements ServerMessage {}
