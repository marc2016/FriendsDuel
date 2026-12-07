package de.friendsduel.storage;

import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresSiteSettingsStore implements SiteSettingsStore {

  private final JdbcClient jdbc;

  PostgresSiteSettingsStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public Optional<String> valueOf(String name) {
    return jdbc.sql("SELECT value FROM site_settings WHERE name = ?")
        .param(name)
        .query(String.class)
        .optional();
  }

  @Override
  public void save(String name, String value) {
    jdbc.sql(
            """
            INSERT INTO site_settings (name, value) VALUES (?, ?)
            ON CONFLICT (name) DO UPDATE SET value = excluded.value
            """)
        .params(name, value)
        .update();
  }
}
