package de.friendsduel.storage;

import de.friendsduel.connection.SeatKey;
import de.friendsduel.connection.SeatKeyStore;
import de.friendsduel.room.Nickname;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresSeatKeyStore implements SeatKeyStore {

  private final JdbcClient jdbc;

  PostgresSeatKeyStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public void save(SeatKey seatKey) {
    jdbc.sql(
            """
            INSERT INTO seat_keys (session_key_hash, room_code, nickname, of_removed_player)
            VALUES (?, ?, ?, ?)
            ON CONFLICT (session_key_hash) DO UPDATE SET
              room_code = excluded.room_code,
              nickname = excluded.nickname,
              of_removed_player = excluded.of_removed_player
            """)
        .params(
            seatKey.sessionKeyHash(),
            seatKey.roomCode(),
            seatKey.nickname().value(),
            seatKey.ofRemovedPlayer())
        .update();
  }

  @Override
  public void delete(String sessionKeyHash) {
    jdbc.sql("DELETE FROM seat_keys WHERE session_key_hash = ?").param(sessionKeyHash).update();
  }

  @Override
  public void deleteKeysOfRoom(String roomCode) {
    jdbc.sql("DELETE FROM seat_keys WHERE room_code = ?").param(roomCode).update();
  }

  @Override
  public List<SeatKey> all() {
    return jdbc.sql(
            "SELECT session_key_hash, room_code, nickname, of_removed_player FROM seat_keys")
        .query((row, number) ->
            new SeatKey(
                row.getString("session_key_hash"),
                row.getString("room_code"),
                new Nickname(row.getString("nickname")),
                row.getBoolean("of_removed_player")))
        .list();
  }
}
