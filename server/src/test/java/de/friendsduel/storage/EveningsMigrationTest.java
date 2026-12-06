package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class EveningsMigrationTest {

  @Test
  void roomsAndAccountsSavedBeforeTheEveningsStayAsTheyWereAndNoEveningCounts() {
    TestDatabase database = TestDatabase.createFresh();
    var dataSource =
        new DriverManagerDataSource(database.url(), database.username(), database.password());
    Flyway.configure().dataSource(dataSource).target("4").load().migrate();
    var jdbc = JdbcClient.create(dataSource);
    jdbc.sql("INSERT INTO rooms (code, saved) VALUES ('ABCDE', '{\"code\":\"ABCDE\"}')").update();
    jdbc.sql(
            """
            INSERT INTO accounts (id, username, nickname, password_hash, registered_at)
            VALUES ('00000000-0000-0000-0000-00000000000a', 'marc_l', 'Marc', 'hash', now())
            """)
        .update();

    Flyway.configure().dataSource(dataSource).load().migrate();

    assertThat(jdbc.sql("SELECT saved::text FROM rooms").query(String.class).list())
        .containsExactly("{\"code\": \"ABCDE\"}");
    assertThat(jdbc.sql("SELECT username FROM accounts").query(String.class).list())
        .containsExactly("marc_l");
    assertThat(jdbc.sql("SELECT count(*) FROM evenings").query(Integer.class).single()).isZero();
    assertThat(jdbc.sql("SELECT count(*) FROM evening_players").query(Integer.class).single())
        .isZero();
  }
}
