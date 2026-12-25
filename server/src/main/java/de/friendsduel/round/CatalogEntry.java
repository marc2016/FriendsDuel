package de.friendsduel.round;

import java.util.List;
import java.util.function.Function;

/**
 * An entry of a content catalog that a round shows, such as a question.
 *
 * @param id the id of its row in the catalog
 * @param text the entry with its answer as a person reads it
 */
public record CatalogEntry(String id, String text) {

  /** The entry at this place of a list, or none if the round has no such place. */
  public static <T> List<CatalogEntry> at(
      List<T> entries, int index, Function<T, CatalogEntry> named) {
    return index >= 0 && index < entries.size()
        ? List.of(named.apply(entries.get(index)))
        : List.of();
  }
}
