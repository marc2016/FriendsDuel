package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.signin.KeyHash;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class AccountsMigrationTest {

  @Test
  void roomsAndSeatKeysSavedBeforeTheAccountsStayAsTheyWere() {
    TestDatabase database = TestDatabase.createFresh();
    var dataSource =
        new DriverManagerDataSource(database.url(), database.username(), database.password());
    Flyway.configure().dataSource(dataSource).target("3").load().migrate();
    var jdbc = JdbcClient.create(dataSource);
    jdbc.sql("INSERT INTO rooms (code, saved) VALUES ('ABCDE', '{\"code\":\"ABCDE\"}')").update();
    jdbc.sql("INSERT INTO seat_keys VALUES ('key-of-anna', 'ABCDE', 'Anna', false)").update();

    Flyway.configure().dataSource(dataSource).load().migrate();

    assertThat(jdbc.sql("SELECT saved::text FROM rooms").query(String.class).list())
        .containsExactly("{\"code\": \"ABCDE\"}");
    assertThat(jdbc.sql("SELECT nickname FROM seat_keys").query(String.class).list())
        .containsExactly("Anna");
    assertThat(jdbc.sql("SELECT session_key_hash FROM seat_keys").query(String.class).list())
        .containsExactly(KeyHash.of("key-of-anna"));
    assertThat(jdbc.sql("SELECT count(*) FROM accounts").query(Integer.class).single()).isZero();
  }
}
