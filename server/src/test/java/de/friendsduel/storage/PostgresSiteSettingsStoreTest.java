package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresSiteSettingsStoreTest {

  private final PostgresSiteSettingsStore store =
      new PostgresSiteSettingsStore(
          JdbcClient.create(TestDatabase.createFresh().migratedDataSource()));

  @Test
  void bothSettingsComeBackAsTheyWereSavedLastAndANeverSavedOneIsMissing() {
    assertThat(store.valueOf("test-round.enabled")).isEmpty();

    store.save("test-round.enabled", "true");
    store.save("test-round.enabled", "false");
    store.save("tmdb.api-key", "");

    assertThat(store.valueOf("test-round.enabled")).contains("false");
    assertThat(store.valueOf("tmdb.api-key")).contains("");
  }
}
