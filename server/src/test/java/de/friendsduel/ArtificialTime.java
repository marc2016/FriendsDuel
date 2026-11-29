package de.friendsduel;

import de.friendsduel.connection.RoomTimer;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class ArtificialTime extends Clock implements RoomTimer {

  private record Wakeup(Instant moment, Runnable action) {}

  private final List<Wakeup> pending = new ArrayList<>();
  private Instant now = Instant.parse("2026-11-28T20:00:00Z");

  public void advanceBy(Duration duration) {
    List<Wakeup> due;
    synchronized (this) {
      now = now.plus(duration);
      due =
          pending.stream()
              .filter(wakeup -> !wakeup.moment().isAfter(now))
              .sorted(Comparator.comparing(Wakeup::moment))
              .toList();
      pending.removeAll(due);
    }
    due.forEach(wakeup -> wakeup.action().run());
  }

  @Override
  public synchronized void schedule(Instant moment, Runnable action) {
    pending.add(new Wakeup(moment, action));
  }

  @Override
  public synchronized Instant instant() {
    return now;
  }

  @Override
  public ZoneId getZone() {
    return ZoneOffset.UTC;
  }

  @Override
  public Clock withZone(ZoneId zone) {
    throw new UnsupportedOperationException("artificial time runs in UTC only");
  }
}
