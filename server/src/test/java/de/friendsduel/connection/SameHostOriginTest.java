package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.http.server.ServletServerHttpResponse;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class SameHostOriginTest {

  private final SameHostOrigin check = new SameHostOrigin();

  private boolean accepts(@Nullable String origin, @Nullable String host) {
    return handshake(origin, host, new MockHttpServletResponse());
  }

  private boolean handshake(
      @Nullable String origin, @Nullable String host, MockHttpServletResponse response) {
    var request = new MockHttpServletRequest("GET", "/ws");
    if (origin != null) {
      request.addHeader("Origin", origin);
    }
    request.removeHeader("Host");
    if (host != null) {
      request.addHeader("Host", host);
    }
    return check.beforeHandshake(
        new ServletServerHttpRequest(request),
        new ServletServerHttpResponse(response),
        null,
        new HashMap<>());
  }

  @ParameterizedTest
  @CsvSource({
    "https://game.example.de, game.example.de",
    "http://localhost:5173, localhost:5173",
    "https://Game.Example.DE, game.example.de",
    "https://game.example.de:443, game.example.de",
    "https://game.example.de, game.example.de:443",
    "http://game.example.de, game.example.de:80"
  })
  void aPageOfTheSameHostIsAccepted(String origin, String host) {
    assertThat(accepts(origin, host)).isTrue();
  }

  @Test
  void aRequestWithoutAnOriginComesFromNoPageAndIsAccepted() {
    assertThat(accepts(null, "game.example.de")).isTrue();
  }

  @ParameterizedTest
  @CsvSource({
    "https://evil.example, game.example.de",
    "https://game.example.de.evil.example, game.example.de",
    "http://localhost:5174, localhost:5173",
    "https://game.example.de:8443, game.example.de"
  })
  void aPageOfAnotherHostIsRefusedWith403(String origin, String host) {
    var response = new MockHttpServletResponse();

    assertThat(handshake(origin, host, response)).isFalse();
    assertThat(response.getStatus()).isEqualTo(403);
  }

  @Test
  void aMalformedOriginIsRefused() {
    assertThat(accepts("https://game example.de", "game.example.de")).isFalse();
    assertThat(accepts("null", "game.example.de")).isFalse();
  }

  @ParameterizedTest
  @ValueSource(strings = {"null", "file:///index.html", "https://game example.de"})
  void anOriginWithoutAHostIsRefusedEvenWithoutAHostHeader(String origin) {
    assertThat(accepts(origin, null)).isFalse();
    assertThat(accepts(origin, "")).isFalse();
  }
}
