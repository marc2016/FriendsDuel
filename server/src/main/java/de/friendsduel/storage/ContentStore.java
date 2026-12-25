package de.friendsduel.storage;

import java.util.List;
import java.util.Optional;

/** The catalogs of all games, one like the other, for editing them in the admin area. */
public interface ContentStore {

  record Pack(String id, String name) {}

  /**
   * An entry of a catalog.
   *
   * @param content everything the game keeps about the entry, as JSON
   * @param version changes with the content and the pack
   */
  record Entry(String id, String pack, boolean enabled, String content, String version) {}

  List<Pack> packs(String game);

  /** All entries in the order of their packs. */
  List<Entry> entries(String game);

  Optional<Entry> entry(String game, String id);

  void add(String game, String id, String pack, String content);

  /** Whether the entry still had the given version and is now replaced. */
  boolean replace(String game, String id, String version, String pack, String content);

  /** Whether there is such an entry. */
  boolean switchEntry(String game, String id, boolean enabled);
}
