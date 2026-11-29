package de.friendsduel.room;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class RoomRegistry {

  private final Map<String, Room> roomsByCode = new ConcurrentHashMap<>();
  private final Supplier<String> codeSource;

  @Autowired
  public RoomRegistry() {
    this(RoomCode::random);
  }

  RoomRegistry(Supplier<String> codeSource) {
    this.codeSource = codeSource;
  }

  public Room open(Nickname nickname, Team team) {
    while (true) {
      Room room = Room.openedBy(codeSource.get(), nickname, team);
      if (roomsByCode.putIfAbsent(room.code(), room) == null) {
        return room;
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

  public Room change(String code, UnaryOperator<Room> change) {
    return roomsByCode.compute(find(code).code(), (key, room) -> change.apply(room));
  }
}
