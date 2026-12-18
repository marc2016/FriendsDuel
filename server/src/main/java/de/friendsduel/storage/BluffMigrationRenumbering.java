package de.friendsduel.storage;

import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;

/**
 * The bluff catalog first reached main as V30/V31, below the picture catalog's V32/V33 that was
 * already there (#157). It now is V36/V37. A database that ran it under the old numbers gets its
 * history entries moved to the new ones before Flyway validates, so it keeps the bluff tables and
 * their usage and starts without out-of-order migrations.
 */
@Configuration(proxyBeanMethods = false)
public class BluffMigrationRenumbering {

  private static final String[][] MOVES = {
    {"30", "V30__bluff_catalog.sql", "36", "V36__bluff_catalog.sql"},
    {"31", "V31__bluff_catalog_seed.sql", "37", "V37__bluff_catalog_seed.sql"},
  };

  @Bean
  FlywayMigrationStrategy flywayMigrationStrategy() {
    return flyway -> {
      renumber(flyway.getConfiguration().getDataSource());
      flyway.migrate();
    };
  }

  /** Moves the old history entries of the bluff catalog to their new numbers, if there are any. */
  public static void renumber(DataSource dataSource) {
    var jdbc = JdbcClient.create(dataSource);
    boolean hasHistory =
        jdbc.sql("SELECT to_regclass('flyway_schema_history') IS NOT NULL")
            .query(Boolean.class)
            .single();
    if (!hasHistory) {
      return;
    }
    for (String[] move : MOVES) {
      jdbc.sql(
              "UPDATE flyway_schema_history SET version = :newVersion, script = :newScript"
                  + " WHERE version = :oldVersion AND script = :oldScript")
          .param("oldVersion", move[0])
          .param("oldScript", move[1])
          .param("newVersion", move[2])
          .param("newScript", move[3])
          .update();
    }
  }

  /** Lets a plain Flyway run do the same, for tests. */
  static void migrate(Flyway flyway) {
    renumber(flyway.getConfiguration().getDataSource());
    flyway.migrate();
  }
}
