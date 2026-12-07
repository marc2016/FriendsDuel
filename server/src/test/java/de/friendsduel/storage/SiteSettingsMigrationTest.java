package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class SiteSettingsMigrationTest {

  @Test
  void settingsRestoredFromABackupBeforeTheMigrationStayAsTheyWere() {
    TestDatabase database = TestDatabase.createFresh();
    var dataSource =
        new DriverManagerDataSource(database.url(), database.username(), database.password());
    Flyway.configure().dataSource(dataSource).target("5").load().migrate();
    var jdbc = JdbcClient.create(dataSource);
    jdbc.sql("CREATE TABLE site_settings (name VARCHAR(40) PRIMARY KEY, value TEXT NOT NULL)")
        .update();
    jdbc.sql("INSERT INTO site_settings (name, value) VALUES ('test-round.enabled', 'true')")
        .update();

    Flyway.configure().dataSource(dataSource).load().migrate();

    assertThat(new PostgresSiteSettingsStore(jdbc).valueOf("test-round.enabled")).contains("true");
  }
}
