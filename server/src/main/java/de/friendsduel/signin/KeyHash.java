package de.friendsduel.signin;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * What the server keeps of a random key that a browser shows to be let in again, so that nobody can
 * use what is stored. Keys are long and random, unlike passwords, so a fast hash is enough.
 */
public final class KeyHash {

  private KeyHash() {}

  public static String of(String key) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException missing) {
      throw new IllegalStateException(missing);
    }
  }
}
