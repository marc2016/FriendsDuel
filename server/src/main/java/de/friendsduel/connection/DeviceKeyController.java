package de.friendsduel.connection;

import java.time.Duration;
import java.util.Map;
import java.util.regex.Pattern;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

/**
 * Hands a sign-in key back to the browser as a cookie. Safari deletes whatever a script has saved
 * after seven days without a visit, but keeps cookies that a server has set. The page reads the
 * cookie itself, so it is open to scripts, like the local storage that it backs up.
 */
@RestController
class DeviceKeyController {

  /** The longest time for which browsers keep a cookie. */
  private static final Duration KEPT = Duration.ofDays(400);

  private static final Map<String, String> COOKIES =
      Map.of("account", "friendsduel.signInKey", "site-admin", "friendsduel.siteAdminKey");
  private static final Pattern KEY = Pattern.compile("[A-Za-z0-9_-]{20,100}");

  record DeviceKey(@Nullable String key) {}

  // PUT with JSON: another site cannot send that from a visitor's browser, and so cannot sign the
  // visitor in to an account of its own.
  @PutMapping(path = "/device-keys/{kind}", consumes = MediaType.APPLICATION_JSON_VALUE)
  ResponseEntity<Void> keep(
      @PathVariable String kind,
      @RequestBody DeviceKey deviceKey,
      @RequestHeader(name = HttpHeaders.ORIGIN, required = false) @Nullable String origin) {
    String name = COOKIES.get(kind);
    if (name == null) {
      return ResponseEntity.notFound().build();
    }
    if (deviceKey.key() == null || !KEY.matcher(deviceKey.key()).matches()) {
      return ResponseEntity.badRequest().build();
    }
    ResponseCookie cookie =
        ResponseCookie.from(name, deviceKey.key())
            .path("/")
            .maxAge(KEPT)
            .sameSite("Strict")
            // At home the server is often reached without HTTPS.
            .secure(origin != null && origin.startsWith("https:"))
            .build();
    return ResponseEntity.noContent()
        .header(HttpHeaders.SET_COOKIE, cookie.toString())
        .header(HttpHeaders.CACHE_CONTROL, "no-store")
        .build();
  }
}
