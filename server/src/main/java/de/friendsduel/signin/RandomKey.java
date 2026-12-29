package de.friendsduel.signin;

import java.security.SecureRandom;
import java.util.Base64;

/** A new key that nobody can guess, with which a browser is let in again. */
public final class RandomKey {

  private static final int BYTES = 32;
  private static final SecureRandom RANDOM = new SecureRandom();

  private RandomKey() {}

  public static String next() {
    var bytes = new byte[BYTES];
    RANDOM.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }
}
