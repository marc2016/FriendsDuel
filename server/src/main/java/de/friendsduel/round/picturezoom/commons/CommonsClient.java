package de.friendsduel.round.picturezoom.commons;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Loads a file from Wikimedia Commons, as a thumbnail 1280 pixels wide where Commons makes one,
 * with a User-Agent after the policy of the Wikimedia Foundation. Files narrower than that come as
 * they are; drawings in SVG always come as a PNG thumbnail.
 */
@Component
public class CommonsClient {

  static final String USER_AGENT =
      "FriendsDuel/1.0 (https://github.com/marc2016/FriendsDuel; picture zoom round)";
  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
  private static final Duration READ_TIMEOUT = Duration.ofSeconds(8);
  private static final int WIDTH = 1280;
  private static final int MAX_BYTES = 8 * 1024 * 1024;

  public static class CommonsUnavailable extends RuntimeException {

    private static final long serialVersionUID = 1L;

    CommonsUnavailable(String message) {
      super(message);
    }

    CommonsUnavailable(String message, Throwable cause) {
      super(message, cause);
    }
  }

  private final HttpClient http =
      HttpClient.newBuilder()
          .connectTimeout(CONNECT_TIMEOUT)
          .followRedirects(HttpClient.Redirect.NORMAL)
          .build();
  private final String fileUrl;

  public CommonsClient(
      @Value("${friendsduel.commons.upload-url:https://upload.wikimedia.org/wikipedia/commons/}")
          String fileUrl) {
    this.fileUrl = fileUrl.endsWith("/") ? fileUrl : fileUrl + "/";
  }

  public byte[] original(String file) {
    String name = file.strip().replace(' ', '_');
    String hash = md5Of(name);
    String folder = hash.charAt(0) + "/" + hash.substring(0, 2) + "/";
    boolean drawing = name.toLowerCase(java.util.Locale.ROOT).endsWith(".svg");
    String thumbnail =
        "thumb/"
            + folder
            + encoded(name)
            + "/"
            + WIDTH
            + "px-"
            + encoded(name)
            + (drawing ? ".png" : "");
    try {
      return loaded(thumbnail);
    } catch (FileNotThere tooNarrowForThumbnail) {
      if (drawing) {
        throw tooNarrowForThumbnail;
      }
      return loaded(folder + encoded(name));
    }
  }

  private static final class FileNotThere extends CommonsUnavailable {

    private static final long serialVersionUID = 1L;

    FileNotThere(String message) {
      super(message);
    }
  }

  private byte[] loaded(String path) {
    var request =
        HttpRequest.newBuilder(URI.create(fileUrl + path))
            .timeout(READ_TIMEOUT)
            .header("User-Agent", USER_AGENT)
            .GET()
            .build();
    try {
      HttpResponse<InputStream> response =
          http.send(request, HttpResponse.BodyHandlers.ofInputStream());
      try (InputStream body = response.body()) {
        if (response.statusCode() >= 400 && response.statusCode() < 500) {
          throw new FileNotThere("Commons answered " + response.statusCode());
        }
        if (response.statusCode() != 200) {
          throw new CommonsUnavailable("Commons answered " + response.statusCode());
        }
        byte[] bytes = body.readNBytes(MAX_BYTES + 1);
        if (bytes.length > MAX_BYTES) {
          throw new CommonsUnavailable("The file is larger than " + MAX_BYTES + " bytes");
        }
        return bytes;
      }
    } catch (IOException failed) {
      throw new CommonsUnavailable("Commons could not be reached", failed);
    } catch (InterruptedException interrupted) {
      Thread.currentThread().interrupt();
      throw new CommonsUnavailable("Interrupted while loading from Commons", interrupted);
    }
  }

  private static String md5Of(String name) {
    try {
      byte[] digest =
          java.security.MessageDigest.getInstance("MD5")
              .digest(name.getBytes(StandardCharsets.UTF_8));
      return java.util.HexFormat.of().formatHex(digest);
    } catch (java.security.NoSuchAlgorithmException impossible) {
      throw new IllegalStateException(impossible);
    }
  }

  /** The page of a file on Commons, for the attribution. */
  public static String filePageOf(String file) {
    return "https://commons.wikimedia.org/wiki/File:" + encoded(file);
  }

  private static String encoded(String file) {
    return URLEncoder.encode(file.replace(' ', '_'), StandardCharsets.UTF_8)
        .replace("+", "%20")
        .replace("%2C", ",")
        .replace("%28", "(")
        .replace("%29", ")");
  }
}
