package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Path;
import org.junit.jupiter.api.Test;

class PostgresVersionTest {

  @Test
  void bothComposeFilesRunTheSamePostgresImageAsTheTests() {
    assertRunsTestDatabaseImage(Path.of("compose.yaml"));
    assertRunsTestDatabaseImage(Path.of("../compose.yaml"));
  }

  private static void assertRunsTestDatabaseImage(Path composeFile) {
    assertThat(TestDatabase.databaseImageIn(composeFile))
        .as("db image in %s", composeFile.toAbsolutePath().normalize())
        .isEqualTo(TestDatabase.POSTGRES_IMAGE);
  }
}
