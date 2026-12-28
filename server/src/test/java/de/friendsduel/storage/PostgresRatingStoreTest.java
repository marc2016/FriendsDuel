package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.stats.GameScore;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresRatingStoreTest {

  private final PostgresRatingStore store =
      new PostgresRatingStore(JdbcClient.create(TestDatabase.createFresh().migratedDataSource()));

  @Test
  void theScoreOfAGameIsTheAverageOfItsStars() {
    assertThat(store.scores()).isEmpty();
    store.add("taboo", 5, Instant.EPOCH);
    store.add("taboo", 4, Instant.EPOCH);
    store.add("bluffGame", 2, Instant.EPOCH);

    assertThat(store.scores())
        .containsExactly(new GameScore("bluffGame", 2, 1), new GameScore("taboo", 4.5, 2));
  }
}
