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

/** The timeline in a room: Anna plays for Red, Carla for Blue, a screen watches. */
class TimelineAcceptanceTest {

  private static final String FOUR_CARDS =
      """
      {"cards":4,"pack":null,"packName":null,"secondsToPlace":30,"secondsToSteal":15,"points":10,"stealPoints":5}
      """;
  private static final Duration REVEAL = Duration.ofSeconds(9);
  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();

  private record Card(int year, String fact, String source) {}

  @Test
  void aRoundKeepsItsYearsSecretGoesOnAfterARestartAndCountsThePoints() throws Exception {
    var time = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(time);
    Map<String, Card> cards = cardsByTitle(server.getBean(JdbcClient.class));
    String keyOfAnna;
    String keyOfCarla;
    JsonNode beforeTheRestart;
    try (var anna = BrowserConnection.open(portOf(server));
        var carla = BrowserConnection.open(portOf(server));
        var screen = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("timeline", FOUR_CARDS);
      anna.startEveningPastTheCard();

      JsonNode first = contentWhere(screen, content -> isIn(content, "placing"));
      Card open = cards.get(first.get("card").get("title").asString());
      var atTurn = first.get("teamAtTurn").asString().equals("RED") ? anna : carla;
      var waiting = atTurn == anna ? carla : anna;
      int gap = rightGapIn(first, cards);
      waiting.actInRound("ANSWER", null, gap);
      assertThat(waiting.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      atTurn.actInRound("SUGGEST", null, gap);
      contentWhere(screen, content -> content.path("tips").size() == 1);
      for (var device : List.of(anna, carla, screen)) {
        assertThat(String.join("\n", device.everythingReceived()))
            .doesNotContain(open.fact())
            .doesNotContain(open.source())
            .doesNotContain("\"year\":" + open.year() + ",");
      }
      atTurn.actInRound("ANSWER", null, gap);

      JsonNode revealed = contentWhere(screen, content -> isIn(content, "revealing"));
      assertThat(revealed.get("reveal").get("fact").asString()).isEqualTo(open.fact());
      assertThat(revealed.get("line").get(gap).get("year").asInt()).isEqualTo(open.year());
      time.advanceBy(REVEAL);
      beforeTheRestart = contentWhere(anna, content -> content.path("cardNumber").asInt() == 2);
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
      assertThat(back).isEqualTo(beforeTheRestart);
      anna.resumeEvening();
      viewWhere(anna, view -> view.get("match").get("pause").isNull());

      JsonNode content = back;
      for (int number = 2; number <= 4; number++) {
        var atTurn = content.get("teamAtTurn").asString().equals("RED") ? anna : carla;
        atTurn.actInRound("ANSWER", null, rightGapIn(content, cards));
        contentWhere(anna, seen -> isIn(seen, "revealing"));
        timeAfter.advanceBy(REVEAL);
        if (number < 4) {
          int next = number + 1;
          content = contentWhere(anna, seen -> seen.path("cardNumber").asInt() == next);
        }
      }

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(30);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(30);
    }
  }

  private static Map<String, Card> cardsByTitle(JdbcClient jdbc) {
    return jdbc.sql("SELECT content::text FROM timeline_cards").query(String.class).list().stream()
        .map(JSON::readTree)
        .collect(
            Collectors.toMap(
                card -> card.get("title").asString(),
                card ->
                    new Card(
                        card.get("year").asInt(),
                        card.get("fact").asString(),
                        card.get("source").asString())));
  }

  private static int rightGapIn(JsonNode content, Map<String, Card> cards) {
    int year = cards.get(content.get("card").get("title").asString()).year();
    int gap = 0;
    for (JsonNode lying : content.get("line")) {
      if (lying.get("year").asInt() < year) {
        gap++;
      }
    }
    return gap;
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
