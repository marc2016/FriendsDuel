package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// A message without a password is answered like one with a wrong password, over a connection that
// stays open.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MissingPasswordAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void signingInWithoutAPasswordIsRejectedLikeAWrongPasswordAndTheConnectionStaysOpen()
      throws Exception {
    try (var phone = BrowserConnection.open(port);
        var laptop = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");

      laptop.send(
          """
          {"type":"signIn","username":"marc_l"}
          """);

      assertRejectedWith(laptop.nextMessage(), "Benutzername oder Passwort stimmt nicht.");
      assertThat(laptop.signIn("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  @Test
  void signingInToAnUnknownUsernameWithoutAPasswordIsRejectedTheSameWay() throws Exception {
    try (var laptop = BrowserConnection.open(port)) {
      laptop.send(
          """
          {"type":"signIn","username":"niemand"}
          """);

      assertRejectedWith(laptop.nextMessage(), "Benutzername oder Passwort stimmt nicht.");
      assertThat(laptop.register("marc_l", "geheim12").get("type").asString())
          .isEqualTo("signedIn");
    }
  }

  @Test
  void changingThePasswordWithoutTheCurrentOneIsRejectedAndTheConnectionStaysOpen()
      throws Exception {
    try (var phone = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");

      phone.send(
          """
          {"type":"changePassword","newPassword":"neues-pw10"}
          """);

      assertRejectedWith(phone.nextMessage(), "Das bisherige Passwort stimmt nicht.");
      assertThat(phone.showProfileWaitingForIt().get("username").asString()).isEqualTo("marc_l");
    }
  }

  @Test
  void deletingTheOwnAccountWithoutThePasswordIsRejectedAndTheConnectionStaysOpen()
      throws Exception {
    try (var phone = BrowserConnection.open(port)) {
      phone.register("marc_l", "geheim12");

      phone.send(
          """
          {"type":"deleteOwnAccount"}
          """);

      assertRejectedWith(phone.nextMessage(), "Das Passwort stimmt nicht.");
      assertThat(phone.showProfileWaitingForIt().get("username").asString()).isEqualTo("marc_l");
    }
  }

  @Test
  void registeringWithoutAPasswordIsRejectedAndTheConnectionStaysOpen() throws Exception {
    try (var phone = BrowserConnection.open(port)) {
      phone.send(
          """
          {"type":"register","username":"marc_l"}
          """);

      assertRejectedWith(phone.nextMessage(), "Das Passwort muss mindestens 8 Zeichen lang sein.");
      assertThat(phone.register("marc_l", "geheim12").get("type").asString()).isEqualTo("signedIn");
    }
  }

  private static void assertRejectedWith(JsonNode reply, String message) {
    assertThat(reply.get("type").asString()).isEqualTo("rejected");
    assertThat(reply.get("message").asString()).isEqualTo(message);
  }
}
