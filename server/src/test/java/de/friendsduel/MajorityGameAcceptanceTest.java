package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MajorityGameAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"questions":5,"pack":null,"packName":null,"secondsToAnswer":30,"points":12}
      """;
  private static final List<String> PLANNED_QUESTIONS =
      List.of("maj-al-0001", "maj-al-0002", "maj-al-0003", "maj-al-0004", "maj-al-0006");
  private static final Duration REVEAL = Duration.ofSeconds(15);

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private JdbcClient jdbc;

  @Test
  void theRoomAdminAddsMajorityWinsWith5QuestionsFromAllPacks30SecondsAnd12PointsToThePlaylist()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("majorityGame");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("majorityGame");
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void withoutSelectableMajorityQuestionsMajorityWinsIsNotOfferedButAnEntryInThePlaylistStays()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("majorityGame");
      anna.nextView();
      jdbc.sql("UPDATE majority_questions SET enabled = false").update();
      try {
        JsonNode view = ben.joinRoom(code, "Ben", "BLUE");

        assertThat(offeredRoundTypesIn(view)).doesNotContain("majorityGame");
        assertThat(view.get("playlist").findValuesAsString("roundType"))
            .containsExactly("majorityGame");
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }

  @Test
  void anEntryOf3QuestionsFromEssenTrinkenFeiern45SecondsAnd20PointsIsShownToEveryoneAndPlayedSo()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("majorityGame");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":3,"pack":"essen-feiern","packName":"Essen, Trinken & Feiern",
           "secondsToAnswer":45,"points":20}
          """);
      anna.nextView();

      JsonNode settings = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0).get("settings");
      assertThat(settings.get("questions").asInt()).isEqualTo(3);
      assertThat(settings.get("pack").asString()).isEqualTo("essen-feiern");
      assertThat(settings.get("packName").asString()).isEqualTo("Essen, Trinken & Feiern");
      assertThat(settings.get("secondsToAnswer").asInt()).isEqualTo(45);
      assertThat(settings.get("points").asInt()).isEqualTo(20);
      anna.startEveningPastTheCard();
      JsonNode firstQuestion = anna.nextViewOfARound();
      assertThat(remainingTimeIn(firstQuestion)).isEqualTo(Duration.ofSeconds(45));
      List<JsonNode> reveals = revealsOfQuestionsAnsweredAlike(firstQuestion, anna, ben);
      assertThat(reveals).hasSize(3);
      for (int number = 1; number <= 3; number++) {
        JsonNode reveal = contentIn(reveals.get(number - 1));
        assertThat(packOf(reveal.get("question").asString())).isEqualTo("essen-feiern");
        assertThat(reveal.get("roundPoints").get("RED").asInt()).isEqualTo(20 * number);
        assertThat(reveal.get("roundPoints").get("BLUE").asInt()).isEqualTo(20 * number);
      }
    }
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "0|30|12|Die Zahl der Fragen muss zwischen 1 und 10 liegen.",
        "11|30|12|Die Zahl der Fragen muss zwischen 1 und 10 liegen.",
        "5|9|12|Die Zeit zum Antworten muss zwischen 10 und 120 Sekunden liegen.",
        "5|121|12|Die Zeit zum Antworten muss zwischen 10 und 120 Sekunden liegen.",
        "5|30|0|Die Punkte je Frage müssen zwischen 1 und 100 liegen.",
        "5|30|101|Die Punkte je Frage müssen zwischen 1 und 100 liegen."
      })
  void invalidSettingsAreRejectedWithTheReasonAndTheEntryKeepsItsSettings(
      int questions, int secondsToAnswer, int points, String reason) throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("majorityGame");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":%d,"pack":null,"packName":null,"secondsToAnswer":%d,"points":%d}
          """
              .formatted(questions, secondsToAnswer, points));

      assertThat(anna.nextRejection().get("message").asString()).isEqualTo(reason);
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void aPackTheCatalogDoesNotKnowIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.addPlaylistEntry("majorityGame");
      anna.nextView();

      anna.setPlaylistEntrySettings(
          0,
          """
          {"questions":5,"pack":"kochen","packName":"Kochen","secondsToAnswer":30,"points":12}
          """);

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Dieses Paket gibt es im Katalog nicht.");
    }
  }

  @Test
  void
      anEntryWithAPackWhoseQuestionsAreAllSwitchedOffTakesAChangedTimeAndPlays3QuestionsOfOtherPacks()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry(
          "majorityGame",
          """
          {"questions":3,"pack":"alltag","packName":"Alltag & Zuhause","secondsToAnswer":30,"points":12}
          """);
      viewWhere(anna, view -> !view.get("playlist").isEmpty());
      jdbc.sql("UPDATE majority_questions SET enabled = false WHERE pack = 'alltag'").update();
      try {
        anna.setPlaylistEntrySettings(
            0,
            """
            {"questions":3,"pack":"alltag","packName":"Alltag & Zuhause","secondsToAnswer":60,"points":12}
            """);

        JsonNode changed =
            viewWhere(
                anna,
                view ->
                    view.get("playlist").get(0).get("settings").get("secondsToAnswer").asInt()
                        == 60);
        assertThat(changed.get("playlist").get(0).get("settings").get("pack").asString())
            .isEqualTo("alltag");
        anna.startEveningPastTheCard();
        List<JsonNode> reveals =
            revealsOfQuestionsAnsweredAlike(anna.nextViewOfARound(), anna, ben);
        assertThat(reveals)
            .map(reveal -> packOf(contentIn(reveal).get("question").asString()))
            .hasSize(3)
            .doesNotContain("alltag");
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }

  @Test
  void theRoomAdminCanChooseAllPacksOrOneOfThe4PacksWithSelectableQuestionsByName()
      throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode majorityGame = roundTypeIn(anna.openRoomSeeingView("Anna"), "majorityGame");

      JsonNode packs = majorityGame.get("settingsChoices").get("packs");
      assertThat(packs.findValuesAsString("name"))
          .containsExactly(
              "Alltag & Zuhause",
              "Essen, Trinken & Feiern",
              "Freizeit, Sport & Unterwegs",
              "Medien, Kindheit & Popkultur");
      assertThat(packs.findValuesAsString("id"))
          .containsExactly("alltag", "essen-feiern", "freizeit-unterwegs", "medien-kindheit");
    }
  }

  private static JsonNode roundTypeIn(JsonNode view, String id) {
    return view.get("roundTypes")
        .valueStream()
        .filter(roundType -> roundType.get("id").asString().equals(id))
        .findFirst()
        .orElseThrow();
  }

  private List<JsonNode> revealsOfQuestionsAnsweredAlike(
      JsonNode firstQuestion, BrowserConnection admin, BrowserConnection other) throws Exception {
    List<JsonNode> reveals = new ArrayList<>();
    JsonNode question = firstQuestion;
    while (true) {
      admin.actInRound("ANSWER", "Zzzz Eins", null);
      other.actInRound("ANSWER", "Zzzz Eins", null);
      reveals.add(viewWhere(admin, view -> !contentIn(view).get("reveal").isNull()));
      int number = contentIn(question).get("questionNumber").asInt();
      if (number == contentIn(question).get("questionCount").asInt()) {
        return reveals;
      }
      time.advanceBy(REVEAL);
      question =
          viewWhere(admin, view -> contentIn(view).get("questionNumber").asInt() == number + 1);
    }
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private String packOf(String question) {
    return jdbc.sql("SELECT pack FROM majority_questions WHERE content->>'question' = ?")
        .param(question)
        .query(String.class)
        .single();
  }

  @Test
  void aRoundOf2QuestionsWithMultiplier2Gives24PointsToRedAnd36ToBlueForQuestionsOf8And4And6And12()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
          anna, ben, emil, carla, dirk, settingsWithQuestions(2), 2);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      viewWhere(anna, view -> !contentIn(view).get("reveal").isNull());
      time.advanceBy(REVEAL);
      anna.actInRound("ANSWER", "Zzzz Vier", null);
      ben.actInRound("ANSWER", "Zzzz Fünf", null);
      emil.actInRound("ANSWER", "Zzzz Sechs", null);
      carla.actInRound("ANSWER", "Zzzz Vier", null);
      dirk.actInRound("ANSWER", "Zzzz Vier", null);
      viewWhere(anna, view -> !contentIn(view).get("reveal").isNull());

      time.advanceBy(REVEAL);

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(24);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(36);
    }
  }

  @Test
  void duringTheRevealOnlyTheRoomAdminIsOfferedMergingAndCarlasMergeIsRejected() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
          anna, ben, emil, carla, dirk, settingsWithQuestions(1), 1);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      JsonNode annaSeesReveal = viewWhere(anna, view -> !contentIn(view).get("reveal").isNull());
      JsonNode carlaSeesReveal = viewWhere(carla, view -> !contentIn(view).get("reveal").isNull());
      assertThat(allowedActionsIn(annaSeesReveal)).contains("ACCEPT_ANSWER");
      assertThat(allowedActionsIn(carlaSeesReveal)).doesNotContain("ACCEPT_ANSWER");

      carla.actInRound("ACCEPT_ANSWER", null, 1);

      assertThat(carla.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
    }
  }

  private static List<String> allowedActionsIn(JsonNode view) {
    return view.get("match")
        .get("round")
        .get("allowedActions")
        .valueStream()
        .map(JsonNode::asString)
        .toList();
  }

  private void startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection emil,
      BrowserConnection carla,
      BrowserConnection dirk,
      String settings,
      int multiplier)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    emil.joinRoom(code, "Emil", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dirk.joinRoom(code, "Dirk", "BLUE");
    anna.addPlaylistEntry("majorityGame", settings);
    anna.setMultiplier(0, multiplier);
    anna.startEveningPastTheCard();
    for (var device : new BrowserConnection[] {anna, ben, emil, carla, dirk}) {
      device.nextMessageOfType("roundStarted");
    }
  }

  private static String settingsWithQuestions(int questions) {
    return "{\"questions\":%d,\"pack\":null,\"packName\":null,\"secondsToAnswer\":30,\"points\":12}"
        .formatted(questions);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }

  @Test
  void whenTheSecondOf3QuestionsBeginsTheEveningStillShowsTheScoreBeforeTheRoundAndTheRoundRed8()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
          anna, ben, emil, carla, dirk, settingsWithQuestions(3), 1);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      viewWhere(anna, view -> !contentIn(view).get("reveal").isNull());

      time.advanceBy(REVEAL);

      JsonNode secondQuestion =
          viewWhere(anna, view -> contentIn(view).get("questionNumber").asInt() == 2);
      assertThat(RoomViews.pointsOf(secondQuestion, "RED")).isZero();
      assertThat(RoomViews.pointsOf(secondQuestion, "BLUE")).isZero();
      assertThat(contentIn(secondQuestion).get("roundPoints").get("RED").asInt()).isEqualTo(8);
    }
  }

  @Test
  void
      whileTheTimeRunsNoOtherDeviceReceivesAnnasAnswerTheLikelyAnswersOrLaterQuestionsButSeesSheAnswered()
          throws Exception {
    try (var emil = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = emil.openRoom("Emil");
      anna.joinRoom(code, "Anna", "RED");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      screen.watchRoom(code);
      emil.addPlaylistEntry("majorityGame");
      viewWhere(emil, view -> !view.get("playlist").isEmpty());
      jdbc.sql("UPDATE majority_questions SET enabled = (id IN (:planned))")
          .param("planned", PLANNED_QUESTIONS)
          .update();
      try {
        emil.startEveningPastTheCard();
        String questionText = contentIn(anna.nextViewOfARound()).get("question").asString();
        List<JsonNode> asked = plannedQuestions();
        JsonNode current =
            asked.stream()
                .filter(question -> question.get("question").asString().equals(questionText))
                .findFirst()
                .orElseThrow();
        String annasAnswer = current.get("likelyAnswers").get(0).get("text").asString();

        anna.actInRound("ANSWER", annasAnswer, null);

        for (var other : List.of(ben, carla, emil, screen)) {
          JsonNode view =
              viewWhere(
                  other,
                  seen ->
                      !seen.path("match").path("round").path("content").path("answered").isEmpty());
          assertThat(contentIn(view).get("answered").valueStream().map(JsonNode::asString))
              .containsExactly("Anna");
          String everything = String.join("\n", other.everythingReceived());
          formsOf(current)
              .forEach(form -> assertThat(everything).doesNotContain("\"" + form + "\""));
          for (JsonNode later : asked) {
            if (later != current) {
              assertThat(everything).doesNotContain(later.get("question").asString());
            }
          }
        }
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }

  private static List<String> formsOf(JsonNode question) {
    return question
        .get("likelyAnswers")
        .valueStream()
        .flatMap(likely ->
            Stream.concat(Stream.of(likely.get("text")), likely.get("variants").valueStream()))
        .map(JsonNode::asString)
        .toList();
  }

  private List<JsonNode> plannedQuestions() {
    return jdbc
        .sql("SELECT content::text FROM majority_questions WHERE id IN (:planned)")
        .param("planned", PLANNED_QUESTIONS)
        .query(String.class)
        .list()
        .stream()
        .map(JSON::readTree)
        .toList();
  }

  @Test
  void aRoundStartingWithoutSelectableMajorityQuestionsEndsAtOnceWithoutPointsAndTheEveningGoesOn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("majorityGame");
      viewWhere(anna, view -> !view.get("playlist").isEmpty());
      jdbc.sql("UPDATE majority_questions SET enabled = false").update();
      try {
        anna.startEveningPastTheCard();

        JsonNode result = anna.nextViewIn("RESULT");
        assertThat(RoomViews.pointsOf(result, "RED")).isZero();
        assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }
}
