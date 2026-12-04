package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.ConditionalOnTmdbApiKey;
import de.friendsduel.round.posterround.PosterReveal;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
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

@Component
@ConditionalOnTmdbApiKey
public class PosterImageTokens {

  private static final String CIPHER = "AES/GCM/NoPadding";
  private static final int NONCE_BYTES = 12;
  private static final int TAG_BITS = 128;
  private static final int KEY_BYTES = 32;
  private static final String NONCE_MAC = "HmacSHA256";

  private final SecretKey key = randomKey("AES");
  private final SecretKey nonceKey = randomKey(NONCE_MAC);

  public String tokenFor(PosterImage image) {
    byte[] plain = bytesOf(image);
    byte[] nonce = nonceFor(plain);
    byte[] sealed = sealed(nonce, plain);
    var token = ByteBuffer.allocate(NONCE_BYTES + sealed.length).put(nonce).put(sealed);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(token.array());
  }

  public Optional<PosterImage> imageOf(String token) {
    return decoded(token)
        .filter(bytes -> bytes.length >= NONCE_BYTES)
        .flatMap(this::opened)
        .map(PosterImageTokens::imageFrom);
  }

  private static Optional<byte[]> decoded(String token) {
    try {
      return Optional.of(Base64.getUrlDecoder().decode(token));
    } catch (IllegalArgumentException notBase64) {
      return Optional.empty();
    }
  }

  private Optional<byte[]> opened(byte[] token) {
    byte[] nonce = Arrays.copyOf(token, NONCE_BYTES);
    byte[] sealed = Arrays.copyOfRange(token, NONCE_BYTES, token.length);
    try {
      return Optional.of(cipher(Cipher.DECRYPT_MODE, nonce).doFinal(sealed));
    } catch (GeneralSecurityException notMadeByThisServer) {
      return Optional.empty();
    }
  }

  // A nonce derived from the content repeats only for the same content, which then reveals
  // nothing new, and it gives every stage one stable address the browser can cache.
  private byte[] nonceFor(byte[] plain) {
    try {
      var mac = Mac.getInstance(NONCE_MAC);
      mac.init(nonceKey);
      return Arrays.copyOf(mac.doFinal(plain), NONCE_BYTES);
    } catch (GeneralSecurityException failure) {
      throw new IllegalStateException(failure);
    }
  }

  private static SecretKey randomKey(String algorithm) {
    var key = new byte[KEY_BYTES];
    new SecureRandom().nextBytes(key);
    return new SecretKeySpec(key, algorithm);
  }

  private byte[] sealed(byte[] nonce, byte[] plain) {
    try {
      return cipher(Cipher.ENCRYPT_MODE, nonce).doFinal(plain);
    } catch (GeneralSecurityException failure) {
      throw new IllegalStateException(failure);
    }
  }

  private Cipher cipher(int mode, byte[] nonce) throws GeneralSecurityException {
    var cipher = Cipher.getInstance(CIPHER);
    cipher.init(mode, key, new GCMParameterSpec(TAG_BITS, nonce));
    return cipher;
  }

  private static byte[] bytesOf(PosterImage image) {
    var bytes = new ByteArrayOutputStream();
    try (var data = new DataOutputStream(bytes)) {
      data.writeInt(image.tmdbId());
      data.writeUTF(image.posterPath());
      data.writeUTF(image.reveal().name());
      data.writeInt(image.stage());
      data.writeLong(image.tileSeed());
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    }
    return bytes.toByteArray();
  }

  private static PosterImage imageFrom(byte[] bytes) {
    try (var data = new DataInputStream(new ByteArrayInputStream(bytes))) {
      return new PosterImage(
          data.readInt(),
          data.readUTF(),
          PosterReveal.valueOf(data.readUTF()),
          data.readInt(),
          data.readLong());
    } catch (IOException impossibleInMemory) {
      throw new UncheckedIOException(impossibleInMemory);
    }
  }
}
