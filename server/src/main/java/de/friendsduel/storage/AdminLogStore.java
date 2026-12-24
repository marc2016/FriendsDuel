package de.friendsduel.storage;

import java.time.Instant;
import java.util.List;

public interface AdminLogStore {

  record Entry(Instant at, String actor, String text) {}

  void add(Entry entry);

  /** The newest entries, the latest first. */
  List<Entry> newest(int limit);

  void deleteBefore(Instant moment);
}
