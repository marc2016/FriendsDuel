package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class SiteAdminWithoutSecretAcceptanceTest {

  @LocalServerPort private int port;

  @ParameterizedTest
  @ValueSource(strings = {"", "Sesam öffne dich"})
  void withoutASecretOfTheOperatorAnySecretIsRejected(String secret) throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.signInAsSiteAdmin(secret);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
    }
  }
}
