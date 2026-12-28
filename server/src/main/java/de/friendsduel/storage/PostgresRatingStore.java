package de.friendsduel.storage;

import de.friendsduel.stats.GameScore;
import de.friendsduel.stats.RatingStore;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresRatingStore implements RatingStore {

  private final JdbcClient jdbc;

  PostgresRatingStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public void add(String game, int stars, Instant ratedAt) {
    jdbc.sql("INSERT INTO game_ratings (game, stars, rated_at) VALUES (?, ?, ?)")
        .params(game, stars, Timestamp.from(ratedAt))
        .update();
  }

  @Override
  public List<GameScore> scores() {
    return jdbc.sql(
            """
            SELECT game, avg(stars) AS average, count(*) AS ratings
            FROM game_ratings GROUP BY game ORDER BY game
            """)
        .query((row, number) ->
            new GameScore(row.getString("game"), row.getDouble("average"), row.getInt("ratings")))
        .list();
  }
}
