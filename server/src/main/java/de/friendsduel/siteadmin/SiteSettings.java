package de.friendsduel.siteadmin;

import de.friendsduel.storage.SiteSettingsStore;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class SiteSettings {

  private static final Logger LOG = LoggerFactory.getLogger(SiteSettings.class);
  private static final String TMDB_API_KEY = "tmdb.api-key";
  private static final String TEST_ROUND_ENABLED = "test-round.enabled";

  private final SiteSettingsStore store;
  private final ApplicationEventPublisher events;
  private volatile Optional<String> tmdbApiKey;
  private volatile boolean testRoundEnabled;

  public SiteSettings(
      SiteSettingsStore store,
      @Value("${friendsduel.tmdb.api-key:}") String tmdbApiKeyStartValue,
      @Value("${friendsduel.test-round.enabled:false}") boolean testRoundStartValue,
      ApplicationEventPublisher events) {
    this.store = store;
    this.events = events;
    this.tmdbApiKey = keyIn(store.valueOf(TMDB_API_KEY).orElse(tmdbApiKeyStartValue));
    this.testRoundEnabled =
        store.valueOf(TEST_ROUND_ENABLED).map(Boolean::parseBoolean).orElse(testRoundStartValue);
  }

  public synchronized void saveTmdbApiKey(String key) {
    changeTmdbApiKey(key, "saved");
  }

  public synchronized void removeTmdbApiKey() {
    changeTmdbApiKey("", "removed");
  }

  private void changeTmdbApiKey(String value, String change) {
    store.save(TMDB_API_KEY, value);
    tmdbApiKey = keyIn(value);
    LOG.info("TMDB API key {} in the site admin area", change);
    events.publishEvent(new SiteSettingsChanged());
  }

  private static Optional<String> keyIn(String value) {
    return Optional.of(value).filter(key -> !key.isBlank());
  }

  public synchronized void switchTestRound(boolean enabled) {
    store.save(TEST_ROUND_ENABLED, Boolean.toString(enabled));
    testRoundEnabled = enabled;
    LOG.info("Test round switched {} in the site admin area", enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  public Optional<String> tmdbApiKey() {
    return tmdbApiKey;
  }

  public boolean testRoundEnabled() {
    return testRoundEnabled;
  }
}
