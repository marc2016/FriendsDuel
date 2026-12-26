package de.friendsduel;

import java.io.IOException;
import java.io.Reader;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import org.yaml.snakeyaml.Yaml;

public record TestDatabase(String url, String username, String password) {

  /** The image that players' servers run, with its digest, so that an update needs one change. */
  static final String POSTGRES_IMAGE = databaseImageIn(Path.of("../compose.yaml"));

  private static final PostgreSQLContainer SERVER = startedServer();

  public static TestDatabase createFresh() {
    String name = "test_" + UUID.randomUUID().toString().replace("-", "");
    JdbcClient.create(
            new DriverManagerDataSource(
                SERVER.getJdbcUrl(), SERVER.getUsername(), SERVER.getPassword()))
        .sql("CREATE DATABASE " + name)
        .update();
    return new TestDatabase(
        "jdbc:postgresql://%s:%d/%s"
            .formatted(
                SERVER.getHost(), SERVER.getMappedPort(PostgreSQLContainer.POSTGRESQL_PORT), name),
        SERVER.getUsername(),
        SERVER.getPassword());
  }

  public DataSource migratedDataSource() {
    var dataSource = new DriverManagerDataSource(url, username, password);
    Flyway.configure().dataSource(dataSource).load().migrate();
    return dataSource;
  }

  static String databaseImageIn(Path composeFile) {
    try (Reader reader = Files.newBufferedReader(composeFile)) {
      Map<String, Map<String, Map<String, Object>>> compose = new Yaml().load(reader);
      return (String) compose.get("services").get("db").get("image");
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private static PostgreSQLContainer startedServer() {
    // Every cached Spring context keeps its own pool of ten connections open, more than the default
    // limit of 100 allows for all acceptance tests together.
    var server =
        new PostgreSQLContainer(
                DockerImageName.parse(POSTGRES_IMAGE).asCompatibleSubstituteFor("postgres"))
            .withCommand("postgres", "-c", "fsync=off", "-c", "max_connections=500");
    server.start();
    return server;
  }
}
