package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.pointsOfEntriesIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.room.RoomRegistry;
import de.friendsduel.round.CategoryRound;
import de.friendsduel.round.RoundType;
import java.util.ArrayList;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class RoomSettingsAcceptanceTest {

  @TestConfiguration
  static class CategoryRoundProvided {

    @Bean
    RoundType<?, ?> categoryRound() {
      return new CategoryRound();
    }
  }

  private static final JsonMapper JSON = JsonMapper.builder().build();

  @LocalServerPort private int port;
  @Autowired private RoomRegistry rooms;

  @Test
  void entryWhoseSettingsTheRoomAdminChangedIsPlayedWithThemAndEveryoneSeesTheChange()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("testRound");
      skipViews(1, anna, ben);

      anna.setPlaylistEntrySettings(0, "{\"points\":30}");

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(30);
      }
      anna.startEveningPastTheCard();
      skipViews(2, anna, ben);
      ben.buzz();
      assertThat(pointsOf(ben.nextView(), "BLUE")).isEqualTo(30);
    }
  }

  @Test
  void settingsSentPastTheFormThatTheRoundTypeRejectsAreRejectedWithItsMessageAndChangeNothing()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addTestRound(20);
      anna.nextView();

      anna.setPlaylistEntrySettings(0, "{\"points\":0}");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Testrunde braucht mindestens 1 Punkt.");
      assertThat(pointsOfEntriesIn(ben.joinRoom(code, "Ben", "BLUE"))).containsExactly(20);
    }
  }

  @Test
  void settingsForAThirdEntryOfTwoAreRejectedAndThePlaylistStaysUnchanged() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addTestRound(10);
      anna.addTestRound(20);
      skipViews(2, anna);

      anna.setPlaylistEntrySettings(2, "{\"points\":30}");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Diesen Eintrag gibt es nicht.");
      assertThat(pointsOfEntriesIn(ben.joinRoom(code, "Ben", "BLUE"))).containsExactly(10, 20);
    }
  }

  @Test
  void onceTheEveningHasStartedALaterRoundCannotBeChangedAndIsPlayedWithItsPreviousSettings()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addTestRound(10);
      anna.addTestRound(20);
      anna.startEveningPastTheCard();
      skipViews(4, anna, ben);

      anna.setPlaylistEntrySettings(1, "{\"points\":50}");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Während des Abends lässt sich die Playlist nicht ändern.");
      ben.buzz();
      skipViews(1, anna, ben);
      anna.startNextRound();
      skipViews(1, anna, ben);
      ben.buzz();
      assertThat(pointsOf(ben.nextView(), "BLUE")).isEqualTo(30);
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotChangeTheSettingsOfAnEntry() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addTestRound(10);
      skipViews(1, anna, ben);

      ben.setPlaylistEntrySettings(0, "{\"points\":30}");

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
    }
  }

  @Test
  void whenTheRoomAdminPreparesANewEveningEveryEntryKeepsItsChangedSettings() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("testRound");
      anna.setPlaylistEntrySettings(0, "{\"points\":30}");
      anna.startEveningPastTheCard();
      skipViews(4, anna, ben);
      ben.buzz();
      JsonNode result = ben.nextView();
      assertThat(result.get("phase").asString()).isEqualTo("RESULT");
      anna.nextView();

      anna.returnToLobby();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(pointsOfEntriesIn(view)).containsExactly(30);
      }
    }
  }

  @Test
  void aValueTheServerDoesNotKnowIsRejectedWithTheMessageOfTheRoundTypeAndChangesNothing()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("categoryRound");
      anna.nextView();

      anna.setPlaylistEntrySettings(0, "{\"category\":\"Kochen\"}");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo(CategoryRound.UNKNOWN_CATEGORY);
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings").get("category").asString()).isEqualTo("Film");
    }
  }

  @Test
  void aRoundTypeOffersTheChoicesOnlyTheServerKnowsForItsSettingsFormToTheDevices()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode roundTypes = anna.openRoomSeeingView("Anna").get("roundTypes");

      JsonNode categoryRound =
          roundTypes
              .valueStream()
              .filter(roundType -> roundType.get("id").asString().equals("categoryRound"))
              .findFirst()
              .orElseThrow();
      assertThat(categoryRound.get("settingsChoices").get("categories").valueStream())
          .map(JsonNode::asString)
          .containsExactlyElementsOf(CategoryRound.CATEGORIES);
    }
  }

  @Test
  void anEntryWithTheDefaultSettingsOfItsRoundTypeIsPlayableWithoutFurtherSettings()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("testRound");
      anna.startEveningPastTheCard();
      skipViews(3, anna, ben);

      ben.buzz();

      JsonNode result = ben.nextView();
      assertThat(result.get("phase").asString()).isEqualTo("RESULT");
      assertThat(pointsOf(result, "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void withSixPlacesSetForFourPlayersTheFirstTwoOfThreeVisitorsJoinAndTheThirdIsToldTheRoomIsFull()
      throws Exception {
    var devices = new ArrayList<BrowserConnection>();
    try {
      for (int device = 0; device < 7; device++) {
        devices.add(BrowserConnection.open(port));
      }
      String code = devices.getFirst().openRoom("Anna");
      for (int player = 1; player <= 3; player++) {
        devices.get(player).joinRoom(code, "Spieler " + player, "BLUE");
      }
      devices.getFirst().skipEverythingSoFar();

      devices.getFirst().setMaxPlayers(6);

      assertThat(devices.getFirst().nextView().get("maxPlayers").asInt()).isEqualTo(6);
      assertThat(devices.get(4).joinRoom(code, "Besucher 1", "RED").get("type").asString())
          .isEqualTo("roomView");
      assertThat(devices.get(5).joinRoom(code, "Besucher 2", "RED").get("type").asString())
          .isEqualTo("roomView");
      assertThat(devices.get(6).joinRoom(code, "Besucher 3", "RED").get("message").asString())
          .isEqualTo("Der Raum ist voll.");
    } finally {
      for (BrowserConnection device : devices) {
        device.close();
      }
    }
  }

  @Test
  void whenTheRoomAdminHandsTheRoleToMarcEveryoneSeesMarcAsRoomAdminAndAnnaOnHerSeat()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var marc = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      marc.joinRoom(code, "Marc", "BLUE");
      tv.watchRoom(code);
      skipViews(2, anna);
      skipViews(1, marc);

      anna.handOverAdmin("Marc");

      for (JsonNode view : new JsonNode[] {anna.nextView(), marc.nextView(), tv.nextView()}) {
        assertThat(adminsIn(view)).containsExactly("Marc");
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna");
      }
    }
  }

  @Test
  void theRoleHandedOverDuringARoundGoesToTheConnectedPlayerAndTheRoundGoesOnUnchanged()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      skipViews(3, anna);
      skipViews(2, ben);
      JsonNode roundBefore = ben.nextView().get("match").get("round");

      anna.handOverAdmin("Ben");

      JsonNode afterwards = ben.nextView();
      assertThat(adminsIn(afterwards)).containsExactly("Ben");
      assertThat(afterwards.get("phase").asString()).isEqualTo("ROUND");
      assertThat(afterwards.get("match").get("round")).isEqualTo(roundBefore);
      ben.buzz();
      assertThat(pointsOf(ben.nextView(), "BLUE")).isEqualTo(10);
    }
  }

  @Test
  void theRoleCannotBeHandedToAPlayerWhoIsAwayAndTheRoomAdminIsToldWhy() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      ben.loseConnection();
      skipViews(2, anna);

      anna.handOverAdmin("Ben");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.");
      anna.expectNoFurtherMessage();
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotHandItOverAndTheRoomAdminStaysTheSame()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "BLUE");
      skipViews(2, anna);
      skipViews(1, ben);

      ben.handOverAdmin("Cleo");

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
      try (var dora = BrowserConnection.open(port)) {
        assertThat(adminsIn(dora.joinRoom(code, "Dora", "RED"))).containsExactly("Anna");
      }
    }
  }

  @Test
  void theFormerRoomAdminWhoReturnsAfterHandingOverSitsOnTheSeatAsAnOrdinaryPlayer()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var annaAgain = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.handOverAdmin("Ben");
      skipViews(1, ben);
      anna.loseConnection();
      skipViews(1, ben);

      JsonNode viewOfAnna = annaAgain.returnToSeat(anna.sessionKey());

      assertThat(selfIn(viewOfAnna)).isEqualTo("Anna");
      assertThat(nicknamesIn(teamOf(viewOfAnna, "RED"))).containsExactly("Anna");
      assertThat(adminsIn(viewOfAnna)).containsExactly("Ben");
      assertThat(adminsIn(ben.nextView())).containsExactly("Ben");
    }
  }

  @Test
  void whenTheRoomAdminClosesTheRoomItsPlayersAndSpectatorViewsAreSentAwayAndItsCodeIsInvalid()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);

      anna.closeOwnRoom();

      assertThat(anna.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(ben.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(tv.nextMessageOfType("roomClosed")).isNotNull();
      assertThat(anna.findRoom(code).get("message").asString())
          .isEqualTo("Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
    }
  }

  @Test
  void whenTheRoomAdminClosesTheRoomDuringARoundTheEveningEndsWithoutResultAndTheRoomIsGone()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      await().until(() -> rooms.find(code).roundDeadline().isPresent());
      ben.skipEverythingSoFar();

      anna.closeOwnRoom();

      assertThat(ben.nextMessage().get("type").asString()).isEqualTo("roomClosed");
      ben.expectNoFurtherMessage();
      assertThat(rooms.contains(code)).isFalse();
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotCloseTheRoomAndItStaysAsItWas() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();

      ben.closeOwnRoom();

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
      assertThat(rooms.find(code).players()).hasSize(2);
    }
  }

  @Test
  void aSpectatorViewCanNeitherCloseTheRoomNorHandOverTheRoleNorChangeThePlaces() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);
      skipViews(2, anna);
      skipViews(1, ben);

      tv.closeOwnRoom();
      tv.handOverAdmin("Ben");
      tv.setMaxPlayers(2);

      for (int attempt = 0; attempt < 3; attempt++) {
        assertThat(tv.nextRejection().get("message").asString())
            .isEqualTo("Als Zuschauer kannst du nicht mitspielen.");
      }
      anna.expectNoFurtherMessage();
      assertThat(rooms.find(code).maxPlayers()).isEqualTo(12);
    }
  }

  @Test
  void fewerPlacesThanThePlayersInTheRoomAreRejectedWithTheirNumberAndThePlacesStay()
      throws Exception {
    var devices = new ArrayList<BrowserConnection>();
    try {
      for (int device = 0; device < 6; device++) {
        devices.add(BrowserConnection.open(port));
      }
      String code = devices.getFirst().openRoom("Anna");
      for (int player = 1; player <= 4; player++) {
        devices.get(player).joinRoom(code, "Spieler " + player, "BLUE");
      }
      devices.getFirst().skipEverythingSoFar();

      devices.getFirst().setMaxPlayers(4);

      assertThat(devices.getFirst().nextRejection().get("message").asString())
          .isEqualTo("Im Raum sind schon 5 Spieler.");
      assertThat(devices.get(5).joinRoom(code, "Besucher", "RED").get("maxPlayers").asInt())
          .isEqualTo(12);
    } finally {
      for (BrowserConnection device : devices) {
        device.close();
      }
    }
  }

  @ParameterizedTest
  @ValueSource(ints = {1, 13})
  void aNumberOfPlacesOutsideTwoToTwelveIsRejectedAndTheTwelvePlacesStay(int maxPlayers)
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      anna.setMaxPlayers(maxPlayers);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Zahl der Spielerplätze muss zwischen 2 und 12 liegen.");
      assertThat(ben.joinRoom(code, "Ben", "BLUE").get("maxPlayers").asInt()).isEqualTo(12);
    }
  }

  @Test
  void theNumberOfPlacesCannotBeChangedDuringTheEveningAndStaysAsItWas() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      await().until(() -> rooms.find(code).roundDeadline().isPresent());

      anna.setMaxPlayers(6);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Zahl der Spielerplätze lässt sich nur in der Lobby ändern.");
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("maxPlayers").asInt()).isEqualTo(12);
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminCannotChangeTheNumberOfPlacesAndTheyStay() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();

      ben.setMaxPlayers(6);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("maxPlayers").asInt()).isEqualTo(12);
    }
  }

  @Test
  void afterTwoRoundsEveryoneIsShownThePointsOfEachTeamPerRoundWithTheMultiplierAndTheScore()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(30);
      anna.addTestRound(40);
      anna.addTestRound(10);
      anna.setMultiplier(1, 2);
      anna.startEveningPastTheCard();
      anna.buzz();
      anna.nextMessageOfType("roundStarted");
      anna.startNextRound();
      anna.nextMessageOfType("roundStarted");

      ben.buzz();

      JsonNode view = anna.nextView();
      assertThat(view.at("/match/rounds"))
          .containsExactly(
              JSON.readTree(
                  """
                  {"number":1,"multiplier":1,"skipped":false,"points":[
                    {"team":"RED","name":"Rot","points":30},
                    {"team":"BLUE","name":"Blau","points":0}]}
                  """),
              JSON.readTree(
                  """
                  {"number":2,"multiplier":2,"skipped":false,"points":[
                    {"team":"RED","name":"Rot","points":0},
                    {"team":"BLUE","name":"Blau","points":80}]}
                  """));
      assertThat(pointsOf(view, "RED")).isEqualTo(30);
      assertThat(pointsOf(view, "BLUE")).isEqualTo(80);
    }
  }

  @Test
  void aSkippedRoundIsShownAsSkippedWithoutPointsWhileTheRunningRoundHasNoRowYet()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");
      anna.skipRound();
      anna.nextView();

      anna.startNextRound();

      JsonNode view = anna.nextView();
      assertThat(view.at("/match/round/number").asInt()).isEqualTo(2);
      assertThat(view.at("/match/rounds"))
          .containsExactly(
              JSON.readTree(
                  """
                  {"number":1,"multiplier":1,"skipped":true,"points":[]}
                  """));
    }
  }

  @Test
  void aCorrectionIsShownWithTheRoundInWhichItHappenedAndTheScoreContainsIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");

      anna.correctScore("RED", 20);

      JsonNode view = anna.nextView();
      assertThat(view.at("/match/corrections"))
          .containsExactly(
              JSON.readTree(
                  """
                  {"roundNumber":1,"team":"RED","amount":20}
                  """));
      assertThat(pointsOf(view, "RED")).isEqualTo(20);
    }
  }

  @Test
  void aRoomInTheLobbyThatHasNotPlayedAnEveningHasNoPointsAndTakesNoCorrection() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode view = anna.openRoomSeeingView("Anna");

      anna.correctScore("RED", 20);

      assertThat(view.get("match").isNull()).isTrue();
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Gerade läuft kein Abend.");
    }
  }

  @Test
  void theResultShowsEveryRoundOfTheEveningButTakesNoCorrection() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.addTestRound(20);
      anna.startEveningPastTheCard();
      anna.nextMessageOfType("roundStarted");
      anna.skipRound();
      anna.startNextRound();
      anna.nextMessageOfType("roundStarted");
      ben.buzz();
      JsonNode result = anna.nextView();

      anna.correctScore("RED", 20);

      assertThat(result.get("phase").asString()).isEqualTo("RESULT");
      assertThat(result.at("/match/rounds"))
          .extracting(round -> round.get("number").asInt())
          .containsExactly(1, 2);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Gerade läuft kein Abend.");
    }
  }
}
