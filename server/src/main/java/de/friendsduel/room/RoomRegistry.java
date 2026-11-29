package de.friendsduel.room;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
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

  public Room open(Player opener) {
    while (true) {
      Room room = Room.openedBy(codeSource.get(), opener);
      if (roomsByCode.putIfAbsent(room.code(), room) == null) {
        return room;
      }
    }
  }

  public int count() {
    return roomsByCode.size();
  }
}
