package de.friendsduel.room;

import java.time.Instant;

public record SavedRoom(Room room, Instant savedAt) {}
