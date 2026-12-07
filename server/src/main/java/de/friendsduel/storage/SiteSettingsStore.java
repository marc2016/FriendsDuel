package de.friendsduel.storage;

import java.util.Optional;

public interface SiteSettingsStore {

  Optional<String> valueOf(String name);

  void save(String name, String value);
}
