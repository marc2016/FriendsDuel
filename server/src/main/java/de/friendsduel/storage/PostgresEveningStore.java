package de.friendsduel.storage;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.stats.EveningPlayer;
import de.friendsduel.stats.EveningStore;
import de.friendsduel.stats.FinishedEvening;
import de.friendsduel.stats.LeaderboardEntry;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresEveningStore implements EveningStore {

  private final JdbcClient jdbc;

  PostgresEveningStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  // One statement, so that an evening is written with all its seats or not at all. Its id decides
  // that a second attempt writes nothing, and an account deleted meanwhile is written as empty.
  @Override
  public void add(FinishedEvening evening) {
    jdbc.sql(
            """
            WITH evening AS (
              INSERT INTO evenings (id, room_code, finished_at, red_score, blue_score, winner)
              VALUES (?, ?, ?, ?, ?, ?)
              ON CONFLICT DO NOTHING
              RETURNING id)
            INSERT INTO evening_players (evening_id, seat, nickname, team, account_id)
            SELECT evening.id, player.seat, player.nickname, player.team, accounts.id
            FROM evening
            CROSS JOIN unnest(CAST(? AS text[]), CAST(? AS text[]), CAST(? AS uuid[]))
              WITH ORDINALITY AS player (nickname, team, account_id, seat)
            LEFT JOIN accounts ON accounts.id = player.account_id
            """)
        .params(
            evening.id(),
            evening.roomCode(),
            Timestamp.from(evening.finishedAt()),
            evening.scores().get(Team.RED),
            evening.scores().get(Team.BLUE),
            evening.winner() == null ? null : evening.winner().name(),
            column(evening, player -> player.nickname().value()),
            column(evening, player -> player.team().name()),
            column(evening, player -> Objects.toString(player.account(), null)))
        .update();
  }

  private static String[] column(
      FinishedEvening evening, Function<EveningPlayer, String> valueOfPlayer) {
    return evening.players().stream().map(valueOfPlayer).toArray(String[]::new);
  }

  @Override
  public List<FinishedEvening> historyOf(UUID account) {
    return eveningsOf(
        jdbc.sql(
                """
                SELECT evenings.*, evening_players.nickname, evening_players.team,
                  evening_players.account_id
                FROM evenings
                JOIN evening_players ON evening_players.evening_id = evenings.id
                WHERE evenings.id IN (SELECT evening_id FROM evening_players WHERE account_id = ?)
                ORDER BY evenings.finished_at DESC, evenings.id, evening_players.seat
                """)
            .param(account)
            .query(PostgresEveningStore::seat)
            .list());
  }

  @Override
  public List<LeaderboardEntry> leaderboard() {
    return jdbc.sql(
            """
            SELECT RANK() OVER (ORDER BY won DESC, won::numeric / played DESC, played DESC) AS place,
              nickname, won, played
            FROM (
              SELECT accounts.nickname,
                count(*) FILTER (WHERE evening_players.team = evenings.winner) AS won,
                count(*) AS played
              FROM evening_players
              JOIN evenings ON evenings.id = evening_players.evening_id
              JOIN accounts ON accounts.id = evening_players.account_id
              GROUP BY accounts.id, accounts.nickname) AS tallies
            ORDER BY place, nickname
            """)
        .query((row, number) ->
            new LeaderboardEntry(
                row.getInt("place"),
                new Nickname(row.getString("nickname")),
                row.getInt("won"),
                row.getInt("played")))
        .list();
  }

  @Override
  public Map<UUID, Integer> eveningsPerAccount() {
    return jdbc
        .sql(
            """
            SELECT account_id, count(*) AS evenings FROM evening_players
            WHERE account_id IS NOT NULL
            GROUP BY account_id
            """)
        .query((row, number) ->
            Map.entry(row.getObject("account_id", UUID.class), row.getInt("evenings")))
        .list()
        .stream()
        .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, Map.Entry::getValue));
  }

  private record SeatAtEvening(FinishedEvening evening, EveningPlayer player) {}

  private static SeatAtEvening seat(ResultSet row, int number) throws SQLException {
    String winner = row.getString("winner");
    var evening =
        new FinishedEvening(
            row.getObject("id", UUID.class),
            row.getString("room_code"),
            row.getTimestamp("finished_at").toInstant(),
            Map.of(Team.RED, row.getInt("red_score"), Team.BLUE, row.getInt("blue_score")),
            winner == null ? null : Team.valueOf(winner),
            List.of());
    var player =
        new EveningPlayer(
            new Nickname(row.getString("nickname")),
            Team.valueOf(row.getString("team")),
            row.getObject("account_id", UUID.class));
    return new SeatAtEvening(evening, player);
  }

  private static List<FinishedEvening> eveningsOf(List<SeatAtEvening> seats) {
    return seats.stream()
        .collect(
            Collectors.groupingBy(
                seat -> seat.evening().id(), LinkedHashMap::new, Collectors.toList()))
        .values()
        .stream()
        .map(seatsOfOneEvening -> {
          FinishedEvening evening = seatsOfOneEvening.getFirst().evening();
          return new FinishedEvening(
              evening.id(),
              evening.roomCode(),
              evening.finishedAt(),
              evening.scores(),
              evening.winner(),
              seatsOfOneEvening.stream().map(SeatAtEvening::player).toList());
        })
        .toList();
  }
}
