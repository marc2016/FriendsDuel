package de.friendsduel;

import java.util.UUID;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.postgresql.PostgreSQLContainer;

public record TestDatabase(String url, String username, String password) {

  static final String POSTGRES_IMAGE = "postgres:17.12-bookworm";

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

  private static PostgreSQLContainer startedServer() {
    // Every cached Spring context keeps its own pool of ten connections open, more than the default
    // limit of 100 allows for all acceptance tests together.
    var server =
        new PostgreSQLContainer(POSTGRES_IMAGE)
            .withCommand("postgres", "-c", "fsync=off", "-c", "max_connections=500");
    server.start();
    return server;
  }
}
