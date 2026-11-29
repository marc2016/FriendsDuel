package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + UntrustedForwardingAcceptanceTest.SECRET,
      "friendsduel.trusted-proxy=192.0.2.1"
    })
class UntrustedForwardingAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  @LocalServerPort private int port;

  @Test
  void aForwardedAddressFromAPeerOtherThanTheTrustedProxyCountsWithTheRealAddressOfThePeer()
      throws Exception {
    try (var locked = BrowserConnection.openForwardedFrom("203.0.113.9", port);
        var sameDeviceForgingAnotherAddress =
            BrowserConnection.openForwardedFrom("203.0.113.10", port)) {
      for (int attempt = 0; attempt < 5; attempt++) {
        locked.signInAsSiteAdmin("Sesam schließe dich");
      }

      JsonNode reply = sameDeviceForgingAnotherAddress.signInAsSiteAdmin(SECRET);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
    }
  }
}
