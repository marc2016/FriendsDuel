package de.friendsduel.room;

import java.util.Map;

public record RoundTally(int roundIndex, Map<Team, Integer> points, boolean skipped) {}
