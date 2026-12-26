package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + BehindFurtherProxyAcceptanceTest.SECRET,
      "friendsduel.proxies-in-front=1"
    })
class BehindFurtherProxyAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";
  private static final String FURTHER_PROXY = "172.20.0.1";

  @LocalServerPort private int port;

  @Test
  void aLockLeavesOutOtherDevicesThatComeThroughTheSameProxy() throws Exception {
    try (var locked = BrowserConnection.openForwardedFrom("203.0.113.30, " + FURTHER_PROXY, port);
        var other = BrowserConnection.openForwardedFrom("203.0.113.31, " + FURTHER_PROXY, port)) {
      for (int attempt = 0; attempt < 5; attempt++) {
        locked.signInAsSiteAdmin("Sesam schließe dich");
      }

      assertThat(locked.signInAsSiteAdmin(SECRET).get("type").asString()).isEqualTo("rejected");
      assertThat(other.signInAsSiteAdmin(SECRET).get("type").asString()).isEqualTo("roomOverview");
    }
  }
}
