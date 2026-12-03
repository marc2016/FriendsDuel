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
class SurveyBoardAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void roomAdminAddsTheSurveyBoardAndTheEntryStartsWithItsDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(lobby.get("roundTypes").findValuesAsString("name")).contains("Umfragebrett");

      anna.addPlaylistEntry("surveyBoard");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("surveyBoard");
      JsonNode settings = entry.get("settings");
      assertThat(settings.get("questions").asInt()).isEqualTo(3);
      assertThat(settings.get("category").isNull()).isTrue();
      assertThat(settings.get("categoryName").isNull()).isTrue();
      assertThat(settings.get("boardSize").isNull()).isTrue();
      assertThat(settings.get("buzzSeconds").asInt()).isEqualTo(15);
      assertThat(settings.get("faceoffAnswerSeconds").asInt()).isEqualTo(25);
      assertThat(settings.get("turnSeconds").asInt()).isEqualTo(40);
      assertThat(settings.get("stealSeconds").asInt()).isEqualTo(60);
      assertThat(settings.get("stealEnabled").asBoolean()).isTrue();
    }
  }

  @Test
  void roomAdminCanChooseTheWholeCatalogOrOneOfThe8CategoriesWithSelectableQuestionsByName()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode surveyBoard = surveyBoardIn(anna.openRoomSeeingView("Anna"));

      JsonNode categories = surveyBoard.get("settingsChoices").get("categories");
      assertThat(categories.findValuesAsString("name"))
          .containsExactly(
              "Essen & Trinken",
              "Feste & Feiern",
              "Unterwegs & Urlaub",
              "Zuhause & Familie",
              "Freizeit & Sport",
              "Arbeit & Schule",
              "Alltag & Leute",
              "IT & Nerdkram");
      assertThat(categories.findValuesAsString("id")).hasSize(8).contains("it");
    }
  }

  @Test
  void entryWithChangedSettingsShowsThemInThePlaylistOfEveryone() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("surveyBoard");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":5,"category":"it","categoryName":"IT & Nerdkram","boardSize":5,"buzzSeconds":30,
           "faceoffAnswerSeconds":30,"turnSeconds":30,"stealSeconds":30,"stealEnabled":false}
          """);
      anna.nextView();

      JsonNode settings = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0).get("settings");
      assertThat(settings.get("questions").asInt()).isEqualTo(5);
      assertThat(settings.get("category").asString()).isEqualTo("it");
      assertThat(settings.get("categoryName").asString()).isEqualTo("IT & Nerdkram");
      assertThat(settings.get("boardSize").asInt()).isEqualTo(5);
      assertThat(settings.get("turnSeconds").asInt()).isEqualTo(30);
      assertThat(settings.get("stealEnabled").asBoolean()).isFalse();
    }
  }

  @ParameterizedTest
  @ValueSource(ints = {0, 11})
  void numberOfQuestionsOutside1To10IsRejectedAndTheEntryKeeps3Questions(int questions)
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("surveyBoard");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":%d,"category":null,"categoryName":null,"boardSize":null,"buzzSeconds":15,
           "faceoffAnswerSeconds":25,"turnSeconds":40,"stealSeconds":60,"stealEnabled":true}
          """
              .formatted(questions));

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings").get("questions").asInt()).isEqualTo(3);
    }
  }

  private static JsonNode surveyBoardIn(JsonNode view) {
    return view.get("roundTypes")
        .valueStream()
        .filter(roundType -> roundType.get("id").asString().equals("surveyBoard"))
        .findFirst()
        .orElseThrow();
  }
}
