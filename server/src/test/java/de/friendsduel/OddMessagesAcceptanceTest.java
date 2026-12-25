package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import de.friendsduel.protocol.ClientMessage;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

/** Whatever a device sends, it gets an answer and keeps its connection, and its room goes on. */
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + OddMessagesAcceptanceTest.SECRET)
class OddMessagesAcceptanceTest {

  static final String SECRET = "a-secret-that-is-long-enough";

  @LocalServerPort private int port;

  /** Every kind of message with everything left out, new kinds included. */
  static Stream<String> messagesWithoutContent() {
    return Arrays.stream(ClientMessage.class.getAnnotation(JsonSubTypes.class).value())
        .map(JsonSubTypes.Type::name)
        .filter(type -> !List.of("leaveRoom", "closeOwnRoom").contains(type))
        .map("{\"type\":\"%s\"}"::formatted);
  }

  @ParameterizedTest
  @MethodSource("messagesWithoutContent")
  void aVisitorWhoLeavesEverythingOutKeepsTheConnection(String message) throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      visitor.send(message);

      requireStillAnswering(visitor);
    }
  }

  @ParameterizedTest
  @MethodSource("messagesWithoutContent")
  void anAdminWhoLeavesEverythingOutKeepsTheConnection(String message) throws Exception {
    try (var admin = BrowserConnection.open(port)) {
      admin.openRoom("Anna");
      admin.signInAsSiteAdmin(SECRET);
      admin.send(message);

      requireStillAnswering(admin);
    }
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "",
        "null",
        "[]",
        "{",
        "\"x\"",
        "{\"type\":null}",
        "{\"type\":\"castVotes\",\"games\":[null],\"done\":true}",
        "{\"type\":\"setMaxPlayers\",\"maxPlayers\":99999999999999}",
        "{\"type\":\"movePlaylistEntry\",\"from\":-1,\"to\":7}",
        "{\"type\":\"correctScore\",\"team\":\"RED\",\"amount\":2147483647}",
        "{\"type\":\"addPlaylistEntry\",\"roundType\":\"wordRound\",\"settings\":{\"x\":[]}}"
      })
  void anUnreadableMessageKeepsTheConnection(String message) throws Exception {
    try (var admin = BrowserConnection.open(port)) {
      admin.openRoom("Anna");
      admin.send(message);

      requireStillAnswering(admin);
    }
  }

  // PostgreSQL cannot store these in jsonb; half an emoji is left when a device cuts a text off.
  @ParameterizedTest
  @ValueSource(strings = {"An\\u0000na", "Anna\\ud83c", "\\udf89Anna"})
  void aNicknameThatCannotBeSavedDoesNotStopTheRoom(String nickname) throws Exception {
    try (var admin = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port);
        var other = BrowserConnection.open(port)) {
      String code = admin.openRoom("Carla");

      visitor.send(
          "{\"type\":\"joinRoom\",\"code\":\"%s\",\"nickname\":\"%s\",\"team\":\"RED\"}"
              .formatted(code, nickname));
      requireStillAnswering(visitor);

      JsonNode view = other.joinRoom(code, "Ben", "BLUE");
      assertThat(view.get("type").asString()).isEqualTo("roomView");
    }
  }

  @Test
  void aPlayerWhoseMessageLacksWhatItNeedsReadsAnUnderstandableRejection() throws Exception {
    try (var admin = BrowserConnection.open(port)) {
      admin.openRoom("Anna");
      admin.send("{\"type\":\"changeTeam\"}");

      JsonNode reply = admin.nextMessage();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
    }
  }

  private static void requireStillAnswering(BrowserConnection device) {
    assertThatCode(
            () -> {
              device.send("{\"type\":\"syncClock\",\"deviceTime\":4711}");
              device.nextMessageOfType("clockSynced");
            })
        .doesNotThrowAnyException();
  }
}
