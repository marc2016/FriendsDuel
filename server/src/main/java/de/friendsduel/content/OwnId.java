package de.friendsduel.content;

import java.util.Locale;
import java.util.UUID;

/** Ids of what is added in the admin area; the prefix keeps them apart from delivered ids. */
final class OwnId {

  static final String PREFIX = "eigen-";

  private OwnId() {}

  // The shortest column for ids holds 16 characters.
  static String create() {
    long random = UUID.randomUUID().getMostSignificantBits() >>> 16;
    return PREFIX + String.format(Locale.ROOT, "%012x", random).substring(0, 10);
  }
}
