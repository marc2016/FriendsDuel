package de.friendsduel.connection;

import java.net.URI;
import java.util.Locale;
import java.util.Map;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

/**
 * Accepts a handshake only from a page served under the host it is addressed to. The scheme is not
 * compared: a reverse proxy in front of the web container ends HTTPS, so the server sees plain HTTP
 * while the browser reports its https origin. Requests without an origin come from no browser page
 * and are accepted.
 */
final class SameHostOrigin implements HandshakeInterceptor {

  @Override
  public boolean beforeHandshake(
      ServerHttpRequest request,
      ServerHttpResponse response,
      WebSocketHandler handler,
      Map<String, Object> attributes) {
    String origin = request.getHeaders().getOrigin();
    if (origin == null || isSameHost(origin, request.getHeaders().getFirst(HttpHeaders.HOST))) {
      return true;
    }
    response.setStatusCode(HttpStatus.FORBIDDEN);
    return false;
  }

  @Override
  public void afterHandshake(
      ServerHttpRequest request,
      ServerHttpResponse response,
      WebSocketHandler handler,
      Exception exception) {}

  /** An origin without a host, such as that of a sandboxed frame, is never the same host. */
  private static boolean isSameHost(String origin, @Nullable String host) {
    String authority = authorityOf(origin);
    return authority != null && host != null && normalised(authority).equals(normalised(host));
  }

  private static @Nullable String authorityOf(String origin) {
    try {
      return URI.create(origin).getRawAuthority();
    } catch (IllegalArgumentException malformed) {
      return null;
    }
  }

  private static String normalised(String authority) {
    // A default port may be written out on one side only.
    return authority.toLowerCase(Locale.ROOT).replaceFirst(":(80|443)$", "");
  }
}
