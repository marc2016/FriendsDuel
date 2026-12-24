package de.friendsduel.protocol;

import java.util.List;

public record AdminLogView(List<AdminLogEntryView> entries) implements ServerMessage {}
