package de.friendsduel.connection;

import de.friendsduel.room.RejectionException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

/**
 * Keeps one device from using up the server. All phones of an evening often share one address, so
 * the limits lie far above what an evening needs.
 */
@Component
class ServerLimits {

  private static final Duration HOUR = Duration.ofHours(1);
  private static final int MESSAGES_PER_SECOND = 150;
  private static final int MESSAGES_AT_ONCE = 450;

  private final Clock clock;
  private final int rooms;
  private final int connectionsPerOrigin;
  private final HourlyCount openedRooms;
  private final HourlyCount registrations;
  private final Map<WebSocketSession, String> origins = new HashMap<>();
  private final Map<String, Integer> connections = new HashMap<>();
  private final Map<WebSocketSession, MessageAllowance> allowances = new ConcurrentHashMap<>();

  @Autowired
  ServerLimits(
      Clock clock,
      @Value("${friendsduel.limits.rooms:5000}") int rooms,
      @Value("${friendsduel.limits.rooms-per-hour:60}") int roomsPerHour,
      @Value("${friendsduel.limits.registrations-per-hour:40}") int registrationsPerHour,
      @Value("${friendsduel.limits.connections:200}") int connectionsPerOrigin) {
    this.clock = clock;
    this.rooms = rooms;
    this.connectionsPerOrigin = connectionsPerOrigin;
    this.openedRooms = new HourlyCount(roomsPerHour);
    this.registrations = new HourlyCount(registrationsPerHour);
  }

  /** False if the origin has too many connections already; then this one is not counted. */
  synchronized boolean admit(WebSocketSession session, String origin) {
    if (connections.getOrDefault(origin, 0) >= connectionsPerOrigin) {
      return false;
    }
    origins.put(session, origin);
    connections.merge(origin, 1, Integer::sum);
    allowances.put(session, new MessageAllowance());
    return true;
  }

  synchronized void release(WebSocketSession session) {
    allowances.remove(session);
    String origin = origins.remove(session);
    if (origin != null) {
      connections.computeIfPresent(origin, (key, count) -> count == 1 ? null : count - 1);
    }
  }

  /** Whether the connection may send one more message right now. */
  boolean allowsMessageOf(WebSocketSession session) {
    MessageAllowance allowance = allowances.get(session);
    return allowance == null || allowance.takeOne();
  }

  void requireOneMoreRoom(String origin, int existingRooms) {
    if (existingRooms >= rooms) {
      throw new RejectionException(
          "Auf diesem Server gibt es gerade zu viele Räume. Versuche es später noch einmal.");
    }
    if (!openedRooms.countOneMore(origin)) {
      throw new RejectionException(
          "Von hier wurden in der letzten Stunde zu viele Räume eröffnet."
              + " Versuche es später noch einmal.");
    }
  }

  void requireOneMoreRegistration(String origin) {
    if (!registrations.countOneMore(origin)) {
      throw new RejectionException(
          "Von hier gab es in der letzten Stunde zu viele Registrierungen."
              + " Versuche es später noch einmal.");
    }
  }

  private final class HourlyCount {

    private final int limit;
    private final Map<String, Deque<Instant>> timesByOrigin = new HashMap<>();

    private HourlyCount(int limit) {
      this.limit = limit;
    }

    private synchronized boolean countOneMore(String origin) {
      Instant now = clock.instant();
      Instant anHourAgo = now.minus(HOUR);
      timesByOrigin.values().removeIf(times -> !times.getLast().isAfter(anHourAgo));
      Deque<Instant> times = timesByOrigin.getOrDefault(origin, new ArrayDeque<>());
      times.removeIf(time -> !time.isAfter(anHourAgo));
      if (times.size() >= limit) {
        return false;
      }
      times.addLast(now);
      timesByOrigin.put(origin, times);
      return true;
    }
  }

  /** Refills steadily, so that a short burst passes and a flood does not. */
  private final class MessageAllowance {

    private double left = MESSAGES_AT_ONCE;
    private Instant refilledAt = clock.instant();

    private synchronized boolean takeOne() {
      Instant now = clock.instant();
      double refill = Duration.between(refilledAt, now).toMillis() / 1000.0 * MESSAGES_PER_SECOND;
      left = Math.min(MESSAGES_AT_ONCE, left + Math.max(0, refill));
      refilledAt = now;
      if (left < 1) {
        return false;
      }
      left--;
      return true;
    }
  }
}
