package de.friendsduel.round.musicquiz.deezer;

import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.Optional;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;

/**
 * Seals what an address hands out with AES-GCM, like the poster images, so nobody can change it.
 */
@Component
public class MusicTokens {

  private static final String CIPHER = "AES/GCM/NoPadding";
  private static final int NONCE_BYTES = 12;
  private static final int TAG_BITS = 128;
  private static final int KEY_BYTES = 32;
  private static final int PLAIN_BYTES = Long.BYTES + Integer.BYTES + Long.BYTES;
  private static final String NONCE_MAC = "HmacSHA256";

  private final SecretKey key = randomKey("AES");
  private final SecretKey nonceKey = randomKey(NONCE_MAC);

  public String tokenFor(MusicMedia media) {
    byte[] plain =
        ByteBuffer.allocate(PLAIN_BYTES)
            .putLong(media.trackId())
            .putInt(media.seconds())
            .putLong(media.salt())
            .array();
    byte[] nonce = nonceFor(plain);
    byte[] sealed = run(Cipher.ENCRYPT_MODE, nonce, plain);
    var token = ByteBuffer.allocate(NONCE_BYTES + sealed.length).put(nonce).put(sealed);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(token.array());
  }

  public Optional<MusicMedia> mediaOf(String token) {
    byte[] bytes;
    try {
      bytes = Base64.getUrlDecoder().decode(token);
    } catch (IllegalArgumentException notBase64) {
      return Optional.empty();
    }
    if (bytes.length <= NONCE_BYTES) {
      return Optional.empty();
    }
    byte[] nonce = Arrays.copyOf(bytes, NONCE_BYTES);
    byte[] sealed = Arrays.copyOfRange(bytes, NONCE_BYTES, bytes.length);
    try {
      var cipher = Cipher.getInstance(CIPHER);
      cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(TAG_BITS, nonce));
      byte[] plain = cipher.doFinal(sealed);
      if (plain.length != PLAIN_BYTES) {
        return Optional.empty();
      }
      var read = ByteBuffer.wrap(plain);
      return Optional.of(new MusicMedia(read.getLong(), read.getInt(), read.getLong()));
    } catch (GeneralSecurityException notMadeByThisServer) {
      return Optional.empty();
    }
  }

  // A nonce derived from the content repeats only for the same content, which then reveals
  // nothing new, and it gives every snippet one stable address the browser can cache.
  private byte[] nonceFor(byte[] plain) {
    try {
      var mac = Mac.getInstance(NONCE_MAC);
      mac.init(nonceKey);
      return Arrays.copyOf(mac.doFinal(plain), NONCE_BYTES);
    } catch (GeneralSecurityException failure) {
      throw new IllegalStateException(failure);
    }
  }

  private byte[] run(int mode, byte[] nonce, byte[] input) {
    try {
      var cipher = Cipher.getInstance(CIPHER);
      cipher.init(mode, key, new GCMParameterSpec(TAG_BITS, nonce));
      return cipher.doFinal(input);
    } catch (GeneralSecurityException failure) {
      throw new IllegalStateException(failure);
    }
  }

  private static SecretKey randomKey(String algorithm) {
    var key = new byte[KEY_BYTES];
    new SecureRandom().nextBytes(key);
    return new SecretKeySpec(key, algorithm);
  }
}
