package de.friendsduel.siteadmin;

import de.friendsduel.storage.SiteSettingsStore;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

public class InMemorySiteSettingsStore implements SiteSettingsStore {

  private final Map<String, String> saved = new ConcurrentHashMap<>();

  @Override
  public Optional<String> valueOf(String name) {
    return Optional.ofNullable(saved.get(name));
  }

  @Override
  public void save(String name, String value) {
    saved.put(name, value);
  }
}
