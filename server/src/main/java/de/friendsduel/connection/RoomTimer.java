package de.friendsduel.connection;

import java.time.Instant;

public interface RoomTimer {

  void schedule(Instant moment, Runnable action);
}
