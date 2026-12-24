package de.friendsduel.storage;

import java.util.Optional;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSize {

  private final JdbcClient jdbc;

  DatabaseSize(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  /** The size of the database in bytes, empty while it cannot be reached. */
  public Optional<Long> inBytes() {
    try {
      return Optional.of(
          jdbc.sql("SELECT pg_database_size(current_database())").query(Long.class).single());
    } catch (DataAccessException unreachable) {
      return Optional.empty();
    }
  }
}
