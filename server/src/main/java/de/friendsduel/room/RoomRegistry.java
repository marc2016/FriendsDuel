package de.friendsduel.room;

import java.time.Clock;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class RoomRegistry implements AutoCloseable {

  private final Map<String, Room> roomsByCode = new ConcurrentHashMap<>();
  private final Set<String> unsavedCodes = ConcurrentHashMap.newKeySet();
  private final Supplier<String> codeSource;
  private final RoomStore store;
  private final Clock clock;
  private final List<RoomListener> listeners;
  private volatile boolean closed;

  public RoomRegistry(RoomStore store, Clock clock) {
    this(store, clock, List.of());
  }

  @Autowired
  public RoomRegistry(RoomStore store, Clock clock, List<RoomListener> listeners) {
    this(RoomCode::random, store, clock, listeners);
  }

  RoomRegistry(Supplier<String> codeSource, RoomStore store, Clock clock) {
    this(codeSource, store, clock, List.of());
  }

  private RoomRegistry(
      Supplier<String> codeSource, RoomStore store, Clock clock, List<RoomListener> listeners) {
    this.codeSource = codeSource;
    this.store = store;
    this.clock = clock;
    this.listeners = List.copyOf(listeners);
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
    return open(nickname, team, avatar, account, ShowAdvance.AUTOMATIC);
  }

  public Room open(
      Nickname nickname, Team team, Avatar avatar, @Nullable UUID account, ShowAdvance advance) {
    return open(nickname, team, avatar, account, advance, room -> room);
  }

  /** Opens a room that is prepared before anyone sees it or it is saved for the first time. */
  public Room open(
      Nickname nickname,
      Team team,
      Avatar avatar,
      @Nullable UUID account,
      ShowAdvance advance,
      UnaryOperator<Room> preparation) {
    return open(code -> Room.openedBy(code, nickname, team, avatar, account), advance, preparation);
  }

  /** Opens a room whose room admin does not play. */
  public Room openForDirector(
      @Nullable UUID account, ShowAdvance advance, UnaryOperator<Room> preparation) {
    return open(code -> Room.openedByDirector(code, account), advance, preparation);
  }

  private Room open(
      Function<String, Room> opened, ShowAdvance advance, UnaryOperator<Room> preparation) {
    while (true) {
      Room room =
          preparation.apply(
              opened
                  .apply(codeSource.get())
                  .withShowAdvance(advance)
                  .withOpenedAndLastActiveAt(clock.instant()));
      if (!store.holds(room.code()) && roomsByCode.putIfAbsent(room.code(), room) == null) {
        listeners.forEach(listener -> listener.opened(room));
        return saved(room);
      }
    }
  }

  public Room find(@Nullable String code) {
    if (code == null || code.isBlank()) {
      throw new RejectionException("Bitte gib einen Raum-Code ein.");
    }
    Room room = roomsByCode.get(code.toUpperCase(Locale.ROOT));
    if (room == null) {
      throw new RejectionException(
          "Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
    }
    return room;
  }

  public boolean contains(String code) {
    return roomsByCode.containsKey(code);
  }

  public int count() {
    return roomsByCode.size();
  }

  public Collection<Room> all() {
    return List.copyOf(roomsByCode.values());
  }

  // Changes run within the turn of their room, so nothing comes between finding and storing.
  public Room change(String code, UnaryOperator<Room> change) {
    Instant now = clock.instant();
    Room before = find(code);
    Room after =
        roomsByCode.compute(
            before.code(), (key, room) -> withActivityIfChanged(room, change.apply(room), now));
    listeners.forEach(listener -> listener.changing(before, after));
    return saved(after);
  }

  // A light change is kept but not saved yet. True if it is the first unsaved change of the room:
  // then the caller plans one save a little later with saveIfUnsaved. A normal change, the planned
  // save and shutting down save it, whichever comes first.
  public boolean changeLightly(String code, UnaryOperator<Room> change) {
    Instant now = clock.instant();
    Room before = find(code);
    Room after =
        roomsByCode.compute(
            before.code(), (key, room) -> withActivityIfChanged(room, change.apply(room), now));
    listeners.forEach(listener -> listener.changing(before, after));
    return !closed && unsavedCodes.add(after.code());
  }

  public void saveIfUnsaved(String code) {
    Room room = roomsByCode.get(code);
    if (room != null && unsavedCodes.contains(code)) {
      saved(room);
    }
  }

  private static Room withActivityIfChanged(Room before, Room after, Instant now) {
    return after.equals(before) ? before : after.withLastActivityAt(now);
  }

  public void delete(String code) {
    Room deleted = roomsByCode.remove(code);
    if (deleted != null) {
      listeners.forEach(listener -> listener.deleted(deleted));
    }
    unsavedCodes.remove(code);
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
    unsavedCodes.remove(room.code());
    if (!closed) {
      store.save(room, clock.instant());
    }
    return room;
  }
}
