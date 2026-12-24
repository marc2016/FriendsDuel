package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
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
    try (var anna = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      JsonNode reply = visitor.signInAsSiteAdmin(secret);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Der Admin-Bereich ist nicht eingerichtet.");
      anna.send(
          """
          {"type":"changeTeam","team":"BLUE"}
          """);
      anna.nextView();
      visitor.expectNoFurtherMessage();
      assertThat(reply.toString()).doesNotContain(code);
    }
  }

  @Test
  void withoutASecretTheAdminAreaIsClosedToAccountsToo() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");

      JsonNode reply = anna.signInAsSuperAdmin("anna", "geheim12");

      assertThat(reply.get("message").asString())
          .isEqualTo("Der Admin-Bereich ist nicht eingerichtet.");
    }
  }
}
