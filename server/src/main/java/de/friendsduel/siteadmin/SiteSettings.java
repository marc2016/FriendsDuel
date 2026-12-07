package de.friendsduel.siteadmin;

import de.friendsduel.storage.SiteSettingsStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class SiteSettings {

  private static final Logger LOG = LoggerFactory.getLogger(SiteSettings.class);
  private static final String TEST_ROUND_ENABLED = "test-round.enabled";

  private final SiteSettingsStore store;
  private final ApplicationEventPublisher events;
  private volatile boolean testRoundEnabled;

  public SiteSettings(
      SiteSettingsStore store,
      @Value("${friendsduel.test-round.enabled:false}") boolean testRoundStartValue,
      ApplicationEventPublisher events) {
    this.store = store;
    this.events = events;
    this.testRoundEnabled =
        store.valueOf(TEST_ROUND_ENABLED).map(Boolean::parseBoolean).orElse(testRoundStartValue);
  }

  public synchronized void switchTestRound(boolean enabled) {
    store.save(TEST_ROUND_ENABLED, Boolean.toString(enabled));
    testRoundEnabled = enabled;
    LOG.info("Test round switched {} in the site admin area", enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  public boolean testRoundEnabled() {
    return testRoundEnabled;
  }
}
