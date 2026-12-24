package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.awaitility.Awaitility.await;

import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.Team;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + SiteAdminAcceptanceTest.SECRET,
      "friendsduel.test-round.enabled=true"
    })
class SiteAdminAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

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
  void withTheSecretOfTheOperatorSomeoneIsSignedInAsSiteAdminAndSeesTheOverviewOfTheRooms()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      JsonNode overview = siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(overview.get("type").asString()).isEqualTo("roomOverview");
      assertThat(overview.get("rooms").findValuesAsString("code")).contains(code);
    }
  }

  @Test
  void withAnotherSecretTheSignInIsRejectedWithoutAnyInformationAboutRooms() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      JsonNode reply = visitor.signInAsSiteAdmin("Sesam schließe dich");

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das Geheimnis stimmt nicht.");
      assertThat(String.join("", visitor.everythingReceived())).doesNotContain(code);
    }
  }

  @Test
  void afterFiveWrongSecretsFromTheSameOriginTheRightOneFromThereIsRejectedWithinFiveMinutes()
      throws Exception {
    try (var visitor = BrowserConnection.openForwardedFrom("203.0.113.4", port)) {
      failFiveTimes(visitor);

      JsonNode reply = visitor.signInAsSiteAdmin(SECRET);

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString())
          .isEqualTo("Zu viele Fehlversuche. Versuche es in 5 Minuten noch einmal.");
    }
  }

  @Test
  void whileOneOriginIsLockedTheRightSecretFromADeviceWithAnotherAddressSignsIn() throws Exception {
    try (var locked = BrowserConnection.openForwardedFrom("203.0.113.5", port);
        var other = BrowserConnection.openForwardedFrom("203.0.113.6", port)) {
      failFiveTimes(locked);

      JsonNode reply = other.signInAsSiteAdmin(SECRET);

      assertThat(reply.get("type").asString()).isEqualTo("roomOverview");
    }
  }

  @Test
  void theOriginIsTheAddressAppendedLastBecauseEarlierOnesComeFromTheDeviceItself()
      throws Exception {
    try (var locked = BrowserConnection.openForwardedFrom("203.0.113.7, 198.51.100.7", port);
        var other = BrowserConnection.openForwardedFrom("203.0.113.7, 198.51.100.8", port)) {
      failFiveTimes(locked);

      JsonNode reply = other.signInAsSiteAdmin(SECRET);

      assertThat(reply.get("type").asString()).isEqualTo("roomOverview");
    }
  }

  @Test
  void fiveMinutesAfterTheLockTheRightSecretFromTheLockedOriginSignsIn() throws Exception {
    try (var visitor = BrowserConnection.openForwardedFrom("203.0.113.8", port)) {
      failFiveTimes(visitor);

      time.advanceBy(Duration.ofMinutes(5));

      assertThat(visitor.signInAsSiteAdmin(SECRET).get("type").asString())
          .isEqualTo("roomOverview");
    }
  }

  @Test
  void withTwoRoomsTheOverviewShowsBothWithTheirDetails() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      Instant openingOfTheFirst = time.instant();
      String first = anna.openRoom("Anna");
      time.advanceBy(Duration.ofMinutes(1));
      ben.joinRoom(first, "Ben", "BLUE");
      time.advanceBy(Duration.ofMinutes(1));
      Instant openingOfTheSecond = time.instant();
      String second = cleo.openRoom("Cleo");
      ben.loseConnection();
      await().until(() -> rooms.find(first).missingTeams().contains(Team.BLUE));

      JsonNode overview = siteAdmin.signInAsSiteAdmin(SECRET);

      assertThat(roomIn(overview, first).orElseThrow().toString())
          .isEqualTo(
              """
              {"code":"%s","phase":"LOBBY","players":2,"connectedPlayers":1,\
              "openedAt":%d,"lastActivityAt":%d,"game":null,"round":0,"rounds":0,\
              "canBePaused":false,"canBeResumed":false,"seats":[\
              {"nickname":"Anna","team":"RED","connected":true,"admin":true,"bot":false},\
              {"nickname":"Ben","team":"BLUE","connected":false,"admin":false,"bot":false}]}\
              """
                  .formatted(
                      first, openingOfTheFirst.toEpochMilli(), openingOfTheSecond.toEpochMilli()));
      assertThat(roomIn(overview, second).orElseThrow().toString())
          .isEqualTo(
              """
              {"code":"%s","phase":"LOBBY","players":1,"connectedPlayers":1,\
              "openedAt":%d,"lastActivityAt":%d,"game":null,"round":0,"rounds":0,\
              "canBePaused":false,"canBeResumed":false,"seats":[\
              {"nickname":"Cleo","team":"RED","connected":true,"admin":true,"bot":false}]}\
              """
                  .formatted(
                      second,
                      openingOfTheSecond.toEpochMilli(),
                      openingOfTheSecond.toEpochMilli()));
    }
  }

  @Test
  void aRoomOpenedWhileTheOverviewIsShownAppearsInItWithoutAskingAgain() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      String code = anna.openRoom("Anna");

      await().until(() -> roomIn(siteAdmin.nextMessageOfType("roomOverview"), code).isPresent());
    }
  }

  @Test
  void withoutSignInNeitherTheOverviewNorClosingARoomIsGrantedNorIsAnythingToldAboutRooms()
      throws Exception {
    try (var visitor = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      visitor.closeRoom(code);

      JsonNode reply = visitor.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Das darf nur der Hauptadmin.");
      assertThat(visitor.everythingReceived()).hasSize(1);
      assertThat(anna.findRoom(code).get("type").asString()).isEqualTo("roomFound");
    }
  }

  @Test
  void aClosedRoomSendsItsPlayersAndSpectatorViewsAwayWithTheMessageAndItsCodeIsNoLongerValid()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);
      siteAdmin.signInAsSiteAdmin(SECRET);

      siteAdmin.closeRoom(code);

      assertThat(anna.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(ben.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(tv.nextMessageOfType("roomClosed")).isNotNull();
      await().until(() -> roomIn(siteAdmin.nextMessageOfType("roomOverview"), code).isEmpty());
      assertThat(anna.findRoom(code).get("message").asString())
          .isEqualTo("Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
    }
  }

  @Test
  void aRunningRoomInTheOverviewShowsNoHiddenContentAndTheSiteAdminCannotChangeScoresOrRounds()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      await().until(() -> rooms.find(code).roundDeadline().isPresent());

      JsonNode room = roomIn(siteAdmin.signInAsSiteAdmin(SECRET), code).orElseThrow();

      assertThat(room.propertyNames())
          .containsExactlyInAnyOrder(
              "code",
              "phase",
              "game",
              "round",
              "rounds",
              "players",
              "connectedPlayers",
              "openedAt",
              "lastActivityAt",
              "canBePaused",
              "canBeResumed",
              "seats");
      assertThat(room.get("seats").valueStream().flatMap(seat -> seat.propertyNames().stream()))
          .containsOnly("nickname", "team", "connected", "admin", "bot");
      assertThat(room.get("phase").asString()).isEqualTo("ROUND");
      siteAdmin.correctScore("RED", 99_999);
      assertThat(siteAdmin.nextRejection().get("message").asString())
          .isEqualTo("Du bist in keinem Raum.");
      siteAdmin.skipRound();
      assertThat(siteAdmin.nextRejection().get("message").asString())
          .isEqualTo("Du bist in keinem Raum.");
    }
  }

  @Test
  void theSiteAdminJoinsARoomLikeEveryOtherVisitorWithoutBecomingRoomAdmin() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode view = siteAdmin.joinRoomWaitingForView(code, "Marc", "BLUE");

      assertThat(view.get("type").asString()).isEqualTo("roomView");
      assertThat(RoomViews.playerIn(view, "Marc").get("self").asBoolean()).isTrue();
      assertThat(RoomViews.adminsIn(view)).containsExactly("Anna");
    }
  }

  @Test
  void theTimeLimitOfARoundInAClosedRoomRunsOutWithoutFailing() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      await().until(() -> rooms.find(code).roundDeadline().isPresent());
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.closeRoom(code);
      anna.nextMessageOfType("roomClosed");

      assertThatCode(() -> time.advanceBy(Duration.ofMinutes(1))).doesNotThrowAnyException();
    }
  }

  @Test
  void theHandoverOfTheRoleRoomAdminInAClosedRoomFallsDueWithoutFailing() throws Exception {
    try (var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code;
      try (var anna = BrowserConnection.open(port)) {
        code = anna.openRoom("Anna");
        ben.joinRoom(code, "Ben", "BLUE");
      }
      await().until(() -> rooms.find(code).adminHandoverAt() != null);
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.closeRoom(code);
      ben.nextMessageOfType("roomClosed");

      assertThatCode(() -> time.advanceBy(Duration.ofMinutes(2))).doesNotThrowAnyException();
    }
  }

  @Test
  void theDeletionOfAnAbandonedRoomThatWasClosedFallsDueWithoutFailing() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      String code;
      try (var anna = BrowserConnection.open(port)) {
        code = anna.openRoom("Anna");
      }
      await().until(() -> rooms.find(code).abandonedAt().isPresent());
      siteAdmin.signInAsSiteAdmin(SECRET);
      siteAdmin.closeRoom(code);
      await().until(() -> !rooms.contains(code));

      assertThatCode(() -> time.advanceBy(Duration.ofHours(24))).doesNotThrowAnyException();
    }
  }

  private static void failFiveTimes(BrowserConnection device) throws Exception {
    for (int attempt = 0; attempt < 5; attempt++) {
      device.signInAsSiteAdmin("Sesam schließe dich");
    }
  }

  private static Optional<JsonNode> roomIn(JsonNode overview, String code) {
    return overview
        .get("rooms")
        .valueStream()
        .filter(room -> room.get("code").asString().equals(code))
        .findFirst();
  }
}
