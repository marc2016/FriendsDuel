package de.friendsduel.protocol;

import java.util.List;

public record RoomOverview(List<RoomSummaryView> rooms) implements ServerMessage {}
