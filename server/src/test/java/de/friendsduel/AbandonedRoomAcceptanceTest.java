package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.room.Player;
import de.friendsduel.room.RoomRegistry;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class AbandonedRoomAcceptanceTest {

  private static final Duration ABANDONMENT_LIMIT = Duration.ofHours(24);

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private RoomRegistry rooms;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void aRoomNoPlayerWasConnectedToFor24HoursIsDeletedAndItsCodeLeadsToTheMessageThatItDoesNotExist()
      throws Exception {
    String code;
    try (var anna = BrowserConnection.open(port)) {
      code = anna.openRoom("Anna");
    }
    awaitNoPlayerConnectedTo(code);

    time.advanceBy(ABANDONMENT_LIMIT);

    try (var visitor = BrowserConnection.open(port)) {
      JsonNode reply = visitor.findRoom(code);
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
    }
  }

  @Test
  void aRoomOnlyASpectatorViewIsStillConnectedToIsDeletedAfter24HoursAndTheSpectatorViewIsToldSo()
      throws Exception {
    try (var tv = BrowserConnection.open(port)) {
      try (var anna = BrowserConnection.open(port)) {
        tv.watchRoom(anna.openRoom("Anna"));
      }
      tv.nextView();

      time.advanceBy(ABANDONMENT_LIMIT);

      assertThat(tv.nextMessageOfType("roomDeleted")).isNotNull();
    }
  }

  @Test
  void aBrowserReturningWithTheSessionKeyOfADeletedRoomIsToldItHasNoSeatAnyMore() throws Exception {
    String code;
    String sessionKeyOfAnna;
    try (var anna = BrowserConnection.open(port)) {
      code = anna.openRoom("Anna");
      sessionKeyOfAnna = anna.sessionKey();
    }
    awaitNoPlayerConnectedTo(code);
    time.advanceBy(ABANDONMENT_LIMIT);

    try (var annaAgain = BrowserConnection.open(port)) {
      assertThat(annaAgain.returnToSeat(sessionKeyOfAnna).get("type").asString())
          .isEqualTo("roomLeft");
    }
  }

  @Test
  void aBrowserReturningWithTheSessionKeyOfAPlayerRemovedFromADeletedRoomIsToldItHasNoSeatAnyMore()
      throws Exception {
    String code;
    String sessionKeyOfBen;
    try (var anna = BrowserConnection.open(port)) {
      code = anna.openRoom("Anna");
      try (var ben = BrowserConnection.open(port)) {
        ben.joinRoom(code, "Ben", "BLUE");
        sessionKeyOfBen = ben.sessionKey();
      }
      skipViews(2, anna);
      anna.removePlayer("Ben");
      anna.nextView();
    }
    awaitNoPlayerConnectedTo(code);
    time.advanceBy(ABANDONMENT_LIMIT);

    try (var benAgain = BrowserConnection.open(port)) {
      assertThat(benAgain.returnToSeat(sessionKeyOfBen).get("type").asString())
          .isEqualTo("roomLeft");
    }
  }

  @Test
  void aRoomLeftByItsLastPlayerIsDeletedAfter24Hours() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.send(
          """
          {"type":"leaveRoom"}
          """);
      anna.nextMessageOfType("roomLeft");

      time.advanceBy(ABANDONMENT_LIMIT);

      assertThat(anna.findRoom(code).get("type").asString()).isEqualTo("rejected");
    }
  }

  private void awaitNoPlayerConnectedTo(String code) {
    await().until(() -> rooms.find(code).players().stream().noneMatch(Player::connected));
  }
}
