package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class BluffMigrationRenumberingTest {

  @Test
  void aDatabaseThatRanTheBluffCatalogAsV30AndV31StartsAndKeepsItsBluffUsage() {
    TestDatabase database = TestDatabase.createFresh();
    var dataSource =
        new DriverManagerDataSource(database.url(), database.username(), database.password());
    Flyway.configure().dataSource(dataSource).load().migrate();
    var jdbc = JdbcClient.create(dataSource);
    jdbc.sql(
            "UPDATE flyway_schema_history SET version = '30', script = 'V30__bluff_catalog.sql'"
                + " WHERE version = '36'")
        .update();
    jdbc.sql(
            "UPDATE flyway_schema_history SET version = '31',"
                + " script = 'V31__bluff_catalog_seed.sql' WHERE version = '37'")
        .update();
    String question =
        jdbc.sql("SELECT id FROM bluff_questions LIMIT 1").query(String.class).single();
    jdbc.sql(
            "INSERT INTO bluff_usage (question_id, last_asked_at, times_asked) VALUES (:id, now(), 3)")
        .param("id", question)
        .update();
    var flyway = Flyway.configure().dataSource(dataSource).load();
    assertThat(flyway.validateWithResult().validationSuccessful).isFalse();

    BluffMigrationRenumbering.migrate(flyway);

    assertThat(flyway.validateWithResult().validationSuccessful).isTrue();
    assertThat(
            jdbc.sql(
                    "SELECT version FROM flyway_schema_history WHERE script LIKE '%bluff_catalog%'")
                .query(String.class)
                .list())
        .containsExactlyInAnyOrder("36", "37");
    assertThat(jdbc.sql("SELECT times_asked FROM bluff_usage").query(Integer.class).single())
        .isEqualTo(3);
  }

  @Test
  void aFreshDatabaseAndOneOnTheNewNumbersAreLeftAsTheyAre() {
    TestDatabase database = TestDatabase.createFresh();
    var dataSource =
        new DriverManagerDataSource(database.url(), database.username(), database.password());
    var flyway = Flyway.configure().dataSource(dataSource).load();

    BluffMigrationRenumbering.migrate(flyway);
    BluffMigrationRenumbering.migrate(flyway);

    assertThat(flyway.validateWithResult().validationSuccessful).isTrue();
    assertThat(
            JdbcClient.create(dataSource)
                .sql(
                    "SELECT version FROM flyway_schema_history WHERE script LIKE '%bluff_catalog%'")
                .query(String.class)
                .list())
        .containsExactlyInAnyOrder("36", "37");
  }
}
