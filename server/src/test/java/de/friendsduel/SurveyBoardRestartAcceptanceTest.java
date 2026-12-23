package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.Comparator;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class SurveyBoardRestartAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String TWO_QUESTIONS =
      """
      {"questions":2,"category":null,"categoryName":null,"boardSize":null,"buzzSeconds":15,
       "faceoffAnswerSeconds":25,"turnSeconds":40,"stealSeconds":60,"stealEnabled":true}
      """;
  private static final Duration INTRO = Duration.ofSeconds(3);
  private static final Duration VERDICT = Duration.ofSeconds(3);

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void roomInTeamPlayOfASurveyBoardGoesOnPausedAfterARestartAndPlaysTheSameQuestionOnResuming()
      throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    JsonNode current;
    JsonNode beforeTheRestart;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("surveyBoard", TWO_QUESTIONS);
      anna.startEveningPastTheCard();
      ben.nextMessageOfType("roundStarted");
      timeBeforeTheRestart.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(ben, view -> phaseIn(view).equals("BUZZING"));
      current = questionWithText(contentIn(buzzing).get("question").asString());
      ben.actInRound("BUZZ", null, null);
      viewWhere(ben, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      ben.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      timeBeforeTheRestart.advanceBy(VERDICT);
      viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN"));
      ben.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      timeBeforeTheRestart.advanceBy(VERDICT);
      beforeTheRestart = contentIn(viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN")));
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofMinutes(5));
    try (var restarted = startServer(timeAfterTheRestart);
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(viewOfBen.get("match").get("pause").isNull()).isFalse();
      JsonNode afterTheRestart = contentIn(viewOfBen);
      assertThat(afterTheRestart).isEqualTo(beforeTheRestart);
      assertThat(afterTheRestart.get("pot").asInt())
          .isEqualTo(answerAt(current, 1).get("points").asInt());
      assertThat(afterTheRestart.get("strikes").asInt()).isEqualTo(1);
      assertThat(afterTheRestart.get("correction").get("input").asString())
          .isEqualTo("Zzzz Quatsch");
      anna.resumeEvening();
      viewWhere(ben, view -> view.get("match").get("pause").isNull());

      ben.actInRound("ANSWER", answerAt(current, 2).get("text").asString(), null);

      JsonNode verdict = contentIn(viewWhere(ben, view -> phaseIn(view).equals("VERDICT")));
      assertThat(verdict.get("question").asString()).isEqualTo(current.get("question").asString());
      assertThat(verdict.get("slots").get(1).get("text").asString())
          .isEqualTo(answerAt(current, 2).get("text").asString());
      assertThat(verdict.get("pot").asInt())
          .isEqualTo(
              answerAt(current, 1).get("points").asInt()
                  + answerAt(current, 2).get("points").asInt());
    }
  }

  private JsonNode questionWithText(String text) {
    return JSON.readTree(
        JdbcClient.create(
                new DriverManagerDataSource(
                    database.url(), database.username(), database.password()))
            .sql("SELECT content::text FROM questions WHERE content->>'question' = ?")
            .param(text)
            .query(String.class)
            .single());
  }

  private static JsonNode answerAt(JsonNode question, int position) {
    return question
        .get("answers")
        .valueStream()
        .sorted(
            Comparator.comparingInt((JsonNode answer) -> answer.get("points").asInt()).reversed())
        .toList()
        .get(position - 1);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }

  private static String phaseIn(JsonNode view) {
    return contentIn(view).get("phase").asString();
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.get("match").get("round").get("content");
  }

  private ConfigurableApplicationContext startServer(ArtificialTime time) {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .initializers(context ->
            ((GenericApplicationContext) context)
                .registerBean(
                    ArtificialTime.class, () -> time, definition -> definition.setPrimary(true)))
        .run(
            "--server.port=0",
            "--spring.datasource.url=" + database.url(),
            "--spring.datasource.username=" + database.username(),
            "--spring.datasource.password=" + database.password());
  }

  private static int portOf(ConfigurableApplicationContext server) {
    return server.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
  }
}
