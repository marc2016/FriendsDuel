package de.friendsduel.room;

import java.time.Clock;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class RoomRegistry implements AutoCloseable {

  private final Map<String, Room> roomsByCode = new ConcurrentHashMap<>();
  private final Supplier<String> codeSource;
  private final RoomStore store;
  private final Clock clock;
  private volatile boolean closed;

  @Autowired
  public RoomRegistry(RoomStore store, Clock clock) {
    this(RoomCode::random, store, clock);
  }

  RoomRegistry(Supplier<String> codeSource, RoomStore store, Clock clock) {
    this.codeSource = codeSource;
    this.store = store;
    this.clock = clock;
    for (SavedRoom saved : store.all()) {
      Room restored = saved.room().restartedAt(saved.savedAt(), clock.instant());
      roomsByCode.put(restored.code(), withTimesOfOldSaves(restored, saved.savedAt()));
    }
  }

  // Rooms saved before rooms kept their times count as opened and last active when saved.
  private static Room withTimesOfOldSaves(Room restored, Instant savedAt) {
    return restored.openedAt() == null ? restored.withOpenedAndLastActiveAt(savedAt) : restored;
  }

  public Room open(Nickname nickname, Team team, Avatar avatar) {
    return open(nickname, team, avatar, null);
  }

  public Room open(Nickname nickname, Team team, Avatar avatar, @Nullable UUID account) {
    while (true) {
      Room room =
          Room.openedBy(codeSource.get(), nickname, team, avatar, account)
              .withOpenedAndLastActiveAt(clock.instant());
      if (!store.holds(room.code()) && roomsByCode.putIfAbsent(room.code(), room) == null) {
        return saved(room);
      }
    }
  }

  public Room find(String code) {
    Room room = code == null ? null : roomsByCode.get(code.toUpperCase(Locale.ROOT));
    if (room == null) {
      throw new RejectionException(
          "Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
    }
    return room;
  }

  public boolean contains(String code) {
    return roomsByCode.containsKey(code);
  }

  public Collection<Room> all() {
    return List.copyOf(roomsByCode.values());
  }

  public Room change(String code, UnaryOperator<Room> change) {
    Instant now = clock.instant();
    return saved(
        roomsByCode.compute(
            find(code).code(),
            (key, room) -> withActivityIfChanged(room, change.apply(room), now)));
  }

  private static Room withActivityIfChanged(Room before, Room after, Instant now) {
    return after.equals(before) ? before : after.withLastActivityAt(now);
  }

  public void delete(String code) {
    roomsByCode.remove(code);
    store.delete(code);
  }

  // The moment of the last save is where a restart pauses a running evening, so every room is
  // saved once more on shutdown. The web server reports its connections as closed only after
  // that; their players are then simply away after the restart, without being saved again.
  @Override
  public void close() {
    Instant now = clock.instant();
    roomsByCode.values().forEach(room -> store.save(room, now));
    closed = true;
  }

  private Room saved(Room room) {
    if (!closed) {
      store.save(room, clock.instant());
    }
    return room;
  }
}
