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
class PostgresRoomStore implements RoomStore {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresRoomStore.class);

  private final JdbcClient jdbc;
  private final JsonMapper json;

  PostgresRoomStore(JdbcClient jdbc, JsonMapper json, RoundTypes roundTypes) {
    this.jdbc = jdbc;
    this.json = RoomJson.mapperFrom(json, roundTypes);
  }

  @Override
  public void save(Room room, Instant savedAt) {
    jdbc.sql(
            """
            INSERT INTO rooms (code, saved) VALUES (?, CAST(? AS jsonb))
            ON CONFLICT (code) DO UPDATE SET saved = excluded.saved
            """)
        .params(room.code(), json.writeValueAsString(new SavedRoom(room, savedAt)))
        .update();
  }

  @Override
  public void delete(String code) {
    jdbc.sql("DELETE FROM rooms WHERE code = ?").param(code).update();
  }

  @Override
  public List<SavedRoom> all() {
    return jdbc.sql("SELECT saved::text FROM rooms").query(String.class).list().stream()
        .flatMap(saved -> readable(saved).stream())
        .toList();
  }

  @Override
  public boolean holds(String code) {
    return jdbc.sql("SELECT EXISTS(SELECT 1 FROM rooms WHERE code = ?)")
        .param(code)
        .query(Boolean.class)
        .single();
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
