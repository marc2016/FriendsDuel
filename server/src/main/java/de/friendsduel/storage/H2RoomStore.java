package de.friendsduel.storage;

import de.friendsduel.room.Room;
import de.friendsduel.room.RoomStore;
import de.friendsduel.room.SavedRoom;
import de.friendsduel.round.RoundTypes;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.json.JsonMapper;

@Component
class H2RoomStore implements RoomStore {

  private static final Logger LOG = LoggerFactory.getLogger(H2RoomStore.class);

  private final JdbcClient jdbc;
  private final JsonMapper json;

  H2RoomStore(JdbcClient jdbc, JsonMapper json, RoundTypes roundTypes) {
    this.jdbc = jdbc;
    this.json = RoomJson.mapperFrom(json, roundTypes);
    jdbc.sql("CREATE TABLE IF NOT EXISTS rooms (code VARCHAR(16) PRIMARY KEY, saved CLOB NOT NULL)")
        .update();
  }

  @Override
  public void save(Room room, Instant savedAt) {
    jdbc.sql("MERGE INTO rooms (code, saved) KEY (code) VALUES (?, ?)")
        .params(room.code(), json.writeValueAsString(new SavedRoom(room, savedAt)))
        .update();
  }

  @Override
  public void delete(String code) {
    jdbc.sql("DELETE FROM rooms WHERE code = ?").param(code).update();
  }

  @Override
  public List<SavedRoom> all() {
    return jdbc.sql("SELECT saved FROM rooms").query(String.class).list().stream()
        .flatMap(saved -> readable(saved).stream())
        .toList();
  }

  @Override
  public boolean holds(String code) {
    return jdbc.sql("SELECT COUNT(*) FROM rooms WHERE code = ?")
            .param(code)
            .query(Integer.class)
            .single()
        > 0;
  }

  // A room whose round type is no longer offered, say because the operator switched the test round
  // off, stays saved and comes back once its round type is offered again.
  private Optional<SavedRoom> readable(String saved) {
    try {
      return Optional.of(json.readValue(saved, SavedRoom.class));
    } catch (DatabindException unreadable) {
      LOG.warn("A saved room could not be restored", unreadable);
      return Optional.empty();
    }
  }
}
