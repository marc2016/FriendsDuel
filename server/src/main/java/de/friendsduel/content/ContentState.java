package de.friendsduel.content;

/** Which entries a search shows. */
public enum ContentState {
  ALL,
  ON,
  OFF,
  /** Entries that break the rules of their game, so that it never plays them. */
  NOT_PLAYABLE,
  /** Entries added in the admin area. */
  OWN
}
