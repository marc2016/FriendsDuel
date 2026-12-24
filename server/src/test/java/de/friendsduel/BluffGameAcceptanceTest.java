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
import tools.jackson.databind.json.JsonMapper;

/** The bluff quiz in a room: Anna and Ben play for Red, Carla and Dirk for Blue. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class BluffGameAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"questions":5,"pack":null,"packName":null,"secondsToBluff":60,"secondsToVote":30,\
      "pointsForTruth":10,"pointsPerFooled":5}
      """;
  private static final String ONE_QUESTION =
      """
      {"questions":1,"pack":null,"packName":null,"secondsToBluff":60,"secondsToVote":30,\
      "pointsForTruth":10,"pointsPerFooled":5}
      """;
  private static final String POEMPEL = "bl-sp-0001";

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
    jdbc.sql("UPDATE bluff_questions SET enabled = true").update();
  }

  @Test
  void theRoomAdminAddsABluffQuizWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(RoomViews.offeredRoundTypesIn(lobby)).contains("bluffGame");

      anna.addPlaylistEntry("bluffGame");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("roundType").asString()).isEqualTo("bluffGame");
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void fourPlayersBluffVoteAndSeeTheRevealWithoutSeeingAnythingTooEarly() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      screen.watchRoom(code);
      jdbc.sql("UPDATE bluff_questions SET enabled = (id = :id)").param("id", POEMPEL).update();
      anna.addPlaylistEntry("bluffGame", ONE_QUESTION);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, carla, dirk}) {
        device.nextMessageOfType("roundStarted");
      }

      anna.actInRound("ANSWER", "Pümpel", null);
      JsonNode hint = viewWhere(anna, view -> !contentIn(view).path("ownHint").isNull());
      assertThat(contentIn(hint).get("ownHint").asString()).startsWith("Das ist die richtige");
      anna.actInRound("ANSWER", "Klobürste", null);
      ben.actInRound("ANSWER", "Sitzsack", null);
      carla.actInRound("ANSWER", "Lockenwickler", null);
      viewWhere(screen, view -> contentIn(view).path("bluffed").size() == 3);
      for (var other : new BrowserConnection[] {ben, carla, dirk, screen}) {
        assertThat(String.join("\n", other.everythingReceived()))
            .doesNotContain("Saugglocke", "Pümpel", "Bierkrug", "Duden");
      }
      assertThat(String.join("\n", screen.everythingReceived()))
          .doesNotContain("Klobürste", "Sitzsack");
      dirk.actInRound("ANSWER", "Spucknapf", null);

      JsonNode voting = viewWhere(screen, view -> phaseIn(view).equals("voting"));
      JsonNode ballot = contentIn(voting).get("ballot");
      assertThat(ballot.findValuesAsString("text"))
          .containsExactlyInAnyOrder(
              "Saugglocke", "Klobürste", "Sitzsack", "Lockenwickler", "Spucknapf");
      int truth = numberOf(ballot, "Saugglocke");
      int annas = numberOf(ballot, "Klobürste");
      assertThat(String.join("\n", screen.everythingReceived()))
          .doesNotContain("Duden", "\"truth\"", "\"authors\"");

      anna.actInRound("SUGGEST", null, annas);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das ist deine eigene Antwort.");
      anna.actInRound("SUGGEST", null, truth);
      ben.actInRound("SUGGEST", null, annas);
      carla.actInRound("SUGGEST", null, annas);
      dirk.actInRound("SUGGEST", null, truth);

      JsonNode stepOne = viewWhere(screen, view -> stepIn(view) == 1);
      assertThat(contentIn(stepOne).get("reveal").get("truth").isNull()).isTrue();
      time.advanceBy(Duration.ofSeconds(5));
      JsonNode stepTwo = viewWhere(screen, view -> stepIn(view) == 2);
      assertThat(contentIn(stepTwo).get("reveal").get("source").isNull()).isTrue();
      time.advanceBy(Duration.ofSeconds(5));
      JsonNode stepThree = contentIn(viewWhere(screen, view -> stepIn(view) == 3)).get("reveal");
      assertThat(stepThree.get("truth").asString()).isEqualTo("Saugglocke");
      assertThat(stepThree.get("source").asString()).isEqualTo("Duden online");
      assertThat(stepThree.get("hitTruth").valueStream().map(JsonNode::asString))
          .containsExactly("Anna");
      // Anna hit the truth while bluffing, so only Dirk earns the truth; Carla fell for Anna.
      assertThat(stepThree.get("points").get("RED").asInt()).isEqualTo(5);
      assertThat(stepThree.get("points").get("BLUE").asInt()).isEqualTo(10);
      time.advanceBy(Duration.ofSeconds(8));

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(5);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(10);
    }
  }

  private static int numberOf(JsonNode ballot, String text) {
    return ballot
        .valueStream()
        .filter(answer -> answer.get("text").asString().equals(text))
        .findFirst()
        .orElseThrow()
        .get("number")
        .asInt();
  }

  private static String phaseIn(JsonNode view) {
    return contentIn(view).path("phase").asString("");
  }

  private static int stepIn(JsonNode view) {
    return contentIn(view).path("reveal").path("step").asInt(0);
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
    return view.path("match").path("round").path("content");
  }
}
