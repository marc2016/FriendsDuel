package de.friendsduel.storage;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresAdminLogStore implements AdminLogStore {

  private final JdbcClient jdbc;

  PostgresAdminLogStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public void add(Entry entry) {
    jdbc.sql("INSERT INTO admin_log (at, actor, entry) VALUES (?, ?, ?)")
        .params(Timestamp.from(entry.at()), entry.actor(), entry.text())
        .update();
  }

  @Override
  public List<Entry> newest(int limit) {
    return jdbc.sql("SELECT at, actor, entry FROM admin_log ORDER BY at DESC, id DESC LIMIT ?")
        .param(limit)
        .query((row, number) ->
            new Entry(
                row.getTimestamp("at").toInstant(), row.getString("actor"), row.getString("entry")))
        .list();
  }

  @Override
  public void deleteBefore(Instant moment) {
    jdbc.sql("DELETE FROM admin_log WHERE at < ?").param(Timestamp.from(moment)).update();
  }
}
