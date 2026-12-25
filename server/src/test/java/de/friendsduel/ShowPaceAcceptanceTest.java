package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.function.Predicate;
import org.junit.jupiter.api.AfterEach;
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

/** The calm pace around a question with its usual lengths, in an estimation duel of two. */
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.pace.reading=4s",
      "friendsduel.pace.suspense=6s",
      "friendsduel.pace.standings=5s"
    })
class ShowPaceAcceptanceTest {

  private static final String TWO_QUESTIONS =
      """
      {"questions":2,"pack":null,"packName":null,"secondsToEstimate":30,"points":10,"bullseyeBonus":5}
      """;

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

  @AfterEach
  void enableAllQuestionsAgain() {
    jdbc.sql("UPDATE estimation_questions SET enabled = true").update();
  }

  @Test
  void aQuestionIsReadAnsweredUncoveredResolvedAndFollowedByTheStandings() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      startDuel(anna, carla);

      JsonNode reading = viewWhere(anna, view -> pauseIn(view).path("reading").asBoolean());
      assertThat(contentIn(reading).get("question").asString()).isNotBlank();
      assertThat(remaining(reading, pauseIn(reading).get("endsAt"))).isEqualTo(seconds(4));
      anna.actInRound("ANSWER", "100", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Lest erst die Frage. Gleich könnt ihr antworten.");

      time.advanceBy(seconds(4));
      JsonNode asked = viewWhere(anna, view -> pauseIn(view).isNull());
      assertThat(remaining(asked, asked.get("match").get("round").get("deadline")))
          .isEqualTo(seconds(30));

      anna.actInRound("ANSWER", "100", null);
      // The answers are uncovered in the order in which they arrived.
      viewWhere(anna, view -> !contentIn(view).path("estimated").isEmpty());
      carla.actInRound("ANSWER", "200", null);
      JsonNode suspense = viewWhere(anna, view -> !contentIn(view).path("suspense").isNull());
      JsonNode uncovered = contentIn(suspense).get("suspense");
      assertThat(uncovered.get("answers").findValuesAsString("text")).containsExactly("100", "200");
      assertThat(uncovered.get("millisPerAnswer").asLong()).isEqualTo(1500);
      assertThat(contentIn(suspense).get("reveal").isNull()).isTrue();

      time.advanceBy(seconds(3));
      viewWhere(anna, view -> !contentIn(view).path("reveal").isNull());

      time.advanceBy(seconds(12));
      JsonNode standings = viewWhere(anna, view -> pauseIn(view).path("standings").asBoolean());
      assertThat(remaining(standings, pauseIn(standings).get("endsAt"))).isEqualTo(seconds(5));
      assertThat(contentIn(standings).get("questionNumber").asInt()).isEqualTo(1);

      time.advanceBy(seconds(5));
      JsonNode next = viewWhere(anna, view -> pauseIn(view).path("reading").asBoolean());
      assertThat(contentIn(next).get("questionNumber").asInt()).isEqualTo(2);
    }
  }

  @Test
  void pausedWhileItIsReadTheQuestionIsReadAnewAndThenHasItsFullTime() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      startDuel(anna, carla);
      viewWhere(anna, view -> pauseIn(view).path("reading").asBoolean());

      time.advanceBy(seconds(2));
      anna.pauseEvening();
      viewWhere(
          anna, view -> !pauseIn(view).isNull() && !pauseIn(view).path("reading").asBoolean());
      time.advanceBy(seconds(60));
      anna.resumeEvening();

      JsonNode reading = viewWhere(anna, view -> pauseIn(view).path("reading").asBoolean());
      assertThat(remaining(reading, pauseIn(reading).get("endsAt"))).isEqualTo(seconds(4));
      time.advanceBy(seconds(4));
      JsonNode asked = viewWhere(anna, view -> pauseIn(view).isNull());
      assertThat(remaining(asked, asked.get("match").get("round").get("deadline")))
          .isEqualTo(seconds(30));
    }
  }

  private void startDuel(BrowserConnection anna, BrowserConnection carla) throws Exception {
    String code = anna.openRoom("Anna");
    carla.joinRoom(code, "Carla", "BLUE");
    anna.addPlaylistEntry("estimationDuel", TWO_QUESTIONS);
    anna.startEveningPastTheCard();
  }

  private static Duration seconds(int seconds) {
    return Duration.ofSeconds(seconds);
  }

  private static Duration remaining(JsonNode view, JsonNode moment) {
    return Duration.ofMillis(moment.asLong() - view.get("serverTime").asLong());
  }

  private static JsonNode pauseIn(JsonNode view) {
    return view.path("match").path("pause");
  }

  private static JsonNode contentIn(JsonNode view) {
    return RoomViews.contentOfRoundIn(view);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!isInARound(view) || !wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static boolean isInARound(JsonNode view) {
    return view.path("phase").asString("").equals("ROUND");
  }
}
