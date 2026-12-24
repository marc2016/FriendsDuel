package de.friendsduel.siteadmin;

import de.friendsduel.storage.AdminLogStore;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Component;

/** Keeps for 90 days what was done in the admin area. Entries never hold passwords or keys. */
@Component
public class AdminLog {

  private static final Logger LOG = LoggerFactory.getLogger(AdminLog.class);
  private static final Duration KEPT_FOR = Duration.ofDays(90);
  private static final int SHOWN_ENTRIES = 200;

  private final AdminLogStore store;
  private final Clock clock;

  AdminLog(AdminLogStore store, Clock clock) {
    this.store = store;
    this.clock = clock;
  }

  // The action is done already, so an entry that cannot be written does not make it fail.
  public void add(SiteAdmin admin, String text) {
    Instant now = clock.instant();
    try {
      store.add(new AdminLogStore.Entry(now, admin.name(), text));
      store.deleteBefore(now.minus(KEPT_FOR));
    } catch (DataAccessException failure) {
      LOG.error("The admin log could not be written", failure);
    }
  }

  public List<AdminLogStore.Entry> newest() {
    return store.newest(SHOWN_ENTRIES).stream()
        .filter(entry -> !entry.at().isBefore(clock.instant().minus(KEPT_FOR)))
        .toList();
  }
}
