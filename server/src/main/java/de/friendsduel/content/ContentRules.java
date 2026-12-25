package de.friendsduel.content;

import java.util.List;

/**
 * The rules an entry must keep to before its game may play it, as the catalog of the game knows.
 */
public interface ContentRules {

  List<String> UNREADABLE = List.of("Einige Angaben fehlen oder haben die falsche Form.");

  /** The id of the round type that plays the entries. */
  String game();

  /** The broken rules of an entry with the given content as JSON. */
  List<String> violationsOf(String id, String pack, String content);
}
