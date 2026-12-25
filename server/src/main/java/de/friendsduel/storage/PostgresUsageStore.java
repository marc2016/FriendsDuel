package de.friendsduel.storage;

import de.friendsduel.stats.GameEnd;
import de.friendsduel.stats.GameUsage;
import de.friendsduel.stats.UsageDay;
import de.friendsduel.stats.UsageStore;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresUsageStore implements UsageStore {

  private final JdbcClient jdbc;

  PostgresUsageStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public void addRoom(UUID room, Instant openedAt, int players) {
    jdbc.sql(
            """
            INSERT INTO usage_rooms (id, opened_at, players) VALUES (?, ?, ?)
            ON CONFLICT DO NOTHING
            """)
        .params(room, Timestamp.from(openedAt), players)
        .update();
  }

  @Override
  public void notePlayers(UUID room, int players) {
    jdbc.sql("UPDATE usage_rooms SET players = ? WHERE id = ? AND players < ?")
        .params(players, room, players)
        .update();
  }

  @Override
  public void addGame(UUID evening, int roundIndex, String game, Instant startedAt) {
    jdbc.sql(
            """
            INSERT INTO usage_games (evening, round_index, game, started_at) VALUES (?, ?, ?, ?)
            ON CONFLICT DO NOTHING
            """)
        .params(evening, roundIndex, game, Timestamp.from(startedAt))
        .update();
  }

  @Override
  public void endGame(UUID evening, int roundIndex, GameEnd end) {
    jdbc.sql(
            """
            UPDATE usage_games SET ending = ?
            WHERE evening = ? AND round_index = ? AND ending IS NULL
            """)
        .params(end.name(), evening, roundIndex)
        .update();
  }

  @Override
  public Optional<LocalDate> firstDay(ZoneId zone) {
    return jdbc.sql("SELECT opened_at FROM usage_rooms ORDER BY opened_at LIMIT 1")
        .query(
            (row, number) -> LocalDate.ofInstant(row.getTimestamp("opened_at").toInstant(), zone))
        .optional();
  }

  @Override
  public List<UsageDay> daysFrom(LocalDate first, ZoneId zone) {
    return jdbc.sql(
            """
            SELECT CAST(opened_at AT TIME ZONE ? AS date) AS day,
              count(*) AS rooms, sum(players) AS players
            FROM usage_rooms WHERE opened_at >= ? GROUP BY 1 ORDER BY 1
            """)
        .params(zone.getId(), startOf(first, zone))
        .query((row, number) ->
            new UsageDay(
                row.getObject("day", LocalDate.class), row.getInt("rooms"), row.getInt("players")))
        .list();
  }

  @Override
  public List<GameUsage> gamesFrom(LocalDate first, ZoneId zone) {
    return jdbc.sql(
            """
            SELECT game,
              count(*) FILTER (WHERE ending = 'FINISHED') AS finished,
              count(*) FILTER (WHERE ending = 'SKIPPED') AS skipped,
              count(*) FILTER (WHERE ending = 'ABANDONED') AS abandoned
            FROM usage_games WHERE started_at >= ? AND ending IS NOT NULL
            GROUP BY game ORDER BY count(*) DESC, game
            """)
        .param(startOf(first, zone))
        .query((row, number) ->
            new GameUsage(
                row.getString("game"),
                row.getInt("finished"),
                row.getInt("skipped"),
                row.getInt("abandoned")))
        .list();
  }

  private static Timestamp startOf(LocalDate day, ZoneId zone) {
    return Timestamp.from(day.atStartOfDay(zone).toInstant());
  }
}
