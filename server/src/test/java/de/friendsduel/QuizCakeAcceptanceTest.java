package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** The quiz in a room: Anna plays for Red, Carla for Blue, a screen watches. */
class QuizCakeAcceptanceTest {

  private static final String FOUR_QUESTIONS_WITH_A_VOTE =
      """
      {"questions":4,"playersChoose":true,"topics":[],"difficulty":null,"secondsToAnswer":20,"points":10}
      """;
  private static final Duration REVEAL = Duration.ofSeconds(8);
  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void playersVoteForTheTopicsAndARunningVoteAndTheCakesSurviveARestart() throws Exception {
    var time = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(time);
    Map<String, String> answers = answersByQuestion(server.getBean(JdbcClient.class));
    String keyOfAnna;
    String keyOfCarla;
    try (var anna = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("quizCake", FOUR_QUESTIONS_WITH_A_VOTE);
      anna.startEveningPastTheCard();
      contentWhere(anna, content -> isIn(content, "voting"));
      anna.actInRound("SUGGEST", null, 2);
      contentWhere(anna, content -> wishesFor(content, 2) == 1);
      keyOfAnna = anna.sessionKey();
      keyOfCarla = carla.sessionKey();
      server.close();
    }

    var timeAfter = new ArtificialTime();
    try (var restarted = startServer(timeAfter);
        var anna = BrowserConnection.open(portOf(restarted));
        var carla = BrowserConnection.open(portOf(restarted))) {
      carla.returnToSeat(keyOfCarla);
      JsonNode back = RoomViews.contentOfRoundIn(anna.returnToSeat(keyOfAnna));
      assertThat(wishesFor(back, 2)).isEqualTo(1);
      assertThat(back.get("vote").get("own").get(0).asInt()).isEqualTo(2);
      anna.resumeEvening();
      viewWhere(anna, view -> view.get("match").get("pause").isNull());
      anna.actInRound("ANSWER", null, null);
      carla.actInRound("ANSWER", null, null);

      for (int number = 1; number <= 4; number++) {
        int current = number;
        JsonNode choosing =
            contentWhere(
                anna,
                content ->
                    isIn(content, "choosing") && content.get("questionNumber").asInt() == current);
        assertThat(choosing.get("topics").valueStream().map(JsonNode::asString))
            .hasSize(6)
            .contains("Stargate");
        boolean annaChooses = choosing.get("chooser").asString().equals("Anna");
        (annaChooses ? anna : carla)
            .actInRound("ANSWER", null, firstMissing(choosing, annaChooses ? "RED" : "BLUE"));
        JsonNode asked = contentWhere(anna, content -> isIn(content, "answering"));
        int right = optionOf(asked, answers.get(asked.get("question").asString()));
        carla.actInRound("ANSWER", null, (right + 1) % 4);
        JsonNode waiting = contentWhere(anna, content -> content.get("finished").size() == 1);
        assertThat(waiting.get("picks")).isEmpty();
        assertThat(waiting.get("reveal").isNull()).isTrue();
        anna.actInRound("ANSWER", null, right);
        JsonNode revealed = contentWhere(anna, content -> isIn(content, "revealing"));
        assertThat(revealed.get("reveal").get("right").asInt()).isEqualTo(right);
        timeAfter.advanceBy(REVEAL);
      }

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(30);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
    }
  }

  private static Map<String, String> answersByQuestion(JdbcClient jdbc) {
    return jdbc.sql("SELECT content::text FROM quiz_questions").query(String.class).list().stream()
        .map(JSON::readTree)
        .collect(
            Collectors.toMap(
                question -> question.get("question").asString(),
                question -> question.get("answer").asString()));
  }

  private static int wishesFor(JsonNode content, int topic) {
    return content.path("vote").path("topics").path(topic).path("wishes").asInt(0);
  }

  private static int firstMissing(JsonNode content, String team) {
    List<Integer> owned =
        content.get("cakes").get(team).valueStream().map(JsonNode::asInt).toList();
    int piece = 0;
    while (owned.contains(piece)) {
      piece++;
    }
    return piece;
  }

  private static int optionOf(JsonNode content, String answer) {
    return content.get("options").valueStream().map(JsonNode::asString).toList().indexOf(answer);
  }

  private static boolean isIn(JsonNode content, String phase) {
    return content.path("phase").asString("").equals(phase);
  }

  private static JsonNode contentWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    return RoomViews.contentOfRoundIn(
        viewWhere(device, view -> wanted.test(view.path("match").path("round").path("content"))));
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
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
