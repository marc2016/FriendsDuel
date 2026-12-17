package de.friendsduel;

import static de.friendsduel.RoomViews.offeredRoundTypesIn;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.function.Predicate;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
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
      {"questions":5,"pack":null,"secondsToAnswer":30,"points":12}
      """;
  private static final Set<String> NICKNAMES = Set.of("Anna", "Ben", "Carla", "Emil");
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
    anna.startEvening();
    for (var device : new BrowserConnection[] {anna, ben, emil, carla, dirk}) {
      device.nextMessageOfType("roundStarted");
    }
  }

  private static String settingsWithQuestions(int questions) {
    return "{\"questions\":%d,\"pack\":null,\"secondsToAnswer\":30,\"points\":12}"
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
      emil.startEvening();
      String questionText = contentIn(anna.nextViewOfARound()).get("question").asString();
      List<JsonNode> asked = questionsAskedLast();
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
        formsOf(current).stream()
            .filter(form -> !NICKNAMES.contains(form))
            .forEach(form -> assertThat(everything).doesNotContain("\"" + form + "\""));
        for (JsonNode later : asked) {
          if (later != current) {
            assertThat(everything).doesNotContain(later.get("question").asString());
          }
        }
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

  private List<JsonNode> questionsAskedLast() {
    return jdbc
        .sql(
            """
            SELECT content::text FROM majority_questions JOIN majority_usage ON question_id = id
            WHERE last_asked_at = (SELECT max(last_asked_at) FROM majority_usage)
            """)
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
        anna.startEvening();

        JsonNode result = anna.nextViewIn("RESULT");
        assertThat(RoomViews.pointsOf(result, "RED")).isZero();
        assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }
}
