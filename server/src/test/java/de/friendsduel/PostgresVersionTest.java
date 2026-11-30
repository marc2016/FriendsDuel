package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.yaml.snakeyaml.Yaml;

class PostgresVersionTest {

  @Test
  void bothComposeFilesRunTheSamePostgresImageAsTheTests() throws IOException {
    assertRunsTestDatabaseImage(Path.of("compose.yaml"));
    assertRunsTestDatabaseImage(Path.of("../compose.yaml"));
  }

  private static void assertRunsTestDatabaseImage(Path composeFile) throws IOException {
    assertThat(dbImageIn(composeFile))
        .as("db image in %s", composeFile.toAbsolutePath().normalize())
        .isEqualTo(TestDatabase.POSTGRES_IMAGE);
  }

  private static Object dbImageIn(Path composeFile) throws IOException {
    try (Reader reader = Files.newBufferedReader(composeFile)) {
      Map<String, Map<String, Map<String, Object>>> compose = new Yaml().load(reader);
      return compose.get("services").get("db").get("image");
    }
  }
}
