package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.pointsOfEntriesIn;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.CategoryRound;
import de.friendsduel.round.RoundType;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import tools.jackson.databind.JsonNode;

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

  @LocalServerPort private int port;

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
      anna.startEvening();
      skipViews(1, anna, ben);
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
      anna.startEvening();
      skipViews(3, anna, ben);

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
      anna.startEvening();
      skipViews(3, anna, ben);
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
      anna.startEvening();
      skipViews(2, anna, ben);

      ben.buzz();

      JsonNode result = ben.nextView();
      assertThat(result.get("phase").asString()).isEqualTo("RESULT");
      assertThat(pointsOf(result, "BLUE")).isEqualTo(10);
    }
  }
}
