package de.friendsduel.storage;

import de.friendsduel.bots.AiProvider;
import de.friendsduel.bots.RoomAiKey;
import de.friendsduel.bots.RoomAiKeyStore;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class PostgresRoomAiKeyStore implements RoomAiKeyStore {

  private final JdbcClient jdbc;

  PostgresRoomAiKeyStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public List<RoomAiKey> all() {
    return jdbc.sql("SELECT room_code, provider, model, api_key, in_use FROM room_ai_keys")
        .query((row, number) ->
            new RoomAiKey(
                row.getString("room_code"),
                AiProvider.valueOf(row.getString("provider")),
                row.getString("model"),
                row.getString("api_key"),
                row.getBoolean("in_use")))
        .list();
  }

  @Override
  @Transactional
  public void replaceKeysOfRoom(String roomCode, List<RoomAiKey> keys) {
    jdbc.sql("DELETE FROM room_ai_keys WHERE room_code = ?").param(roomCode).update();
    for (RoomAiKey key : keys) {
      jdbc.sql(
              """
              INSERT INTO room_ai_keys (room_code, provider, model, api_key, in_use)
              VALUES (?, ?, ?, ?, ?)
              """)
          .params(roomCode, key.provider().name(), key.model(), key.apiKey(), key.inUse())
          .update();
    }
  }
}
