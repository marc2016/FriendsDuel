package de.friendsduel.connection;

import java.net.URI;
import java.util.Locale;
import java.util.Map;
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
    if (origin == null
        || hostOfOrigin(origin)
            .equals(normalised(request.getHeaders().getFirst(HttpHeaders.HOST)))) {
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

  private static String hostOfOrigin(String origin) {
    try {
      String authority = URI.create(origin).getRawAuthority();
      return normalised(authority);
    } catch (IllegalArgumentException malformed) {
      return "";
    }
  }

  private static String normalised(String authority) {
    if (authority == null) {
      return "\0";
    }
    String lower = authority.toLowerCase(Locale.ROOT);
    // A default port may be written out on one side only.
    return lower.replaceFirst(":(80|443)$", "");
  }
}
