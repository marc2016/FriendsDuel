package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.function.Predicate;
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
import tools.jackson.databind.node.MissingNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class WhoAmIEveningAcceptanceTest {

  private static final Duration TURN = Duration.ofSeconds(20);
  private static final Duration REVEAL = Duration.ofSeconds(15);
  private static final String SHORT_TURNS =
      """
      {"pack":null,"packName":null,"questionsPerPlayer":5,"secondsPerTurn":20,"secondsToVote":20,
       "maxMinutes":30,"basePoints":5,"pointsPerSpareQuestion":3}
      """;

  private static final String MANY_QUESTIONS =
      """
      {"pack":null,"packName":null,"questionsPerPlayer":15,"secondsPerTurn":60,"secondsToVote":20,
       "maxMinutes":15,"basePoints":5,"pointsPerSpareQuestion":3}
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

  @Test
  void withMultiplier2RedGets14AndBlue16ForAnna14Ben0Carla20Dirk5AndEmil0OnlyAtTheEndOfTheRound()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      emil.joinRoom(code, "Emil", "BLUE");
      anna.addPlaylistEntry("whoAmI", SHORT_TURNS);
      anna.setMultiplier(0, 2);
      anna.startEveningPastTheCard();
      JsonNode firstTurn = contentIn(ben.nextViewOfARound());
      String annasTerm = termIn(firstTurn, "Anna");
      String carlasTerm = termIn(firstTurn, "Carla");
      String dirksTerm = termIn(firstTurn, "Dirk");

      passTurns(1);
      guess(carla, "Carla", carlasTerm);
      passTurns(3 + 4);
      guess(anna, "Anna", annasTerm);
      JsonNode afterAnnasGuess = viewWhere(ben, view -> pointsIn(view, "Anna") == 14);
      assertThat(RoomViews.pointsOf(afterAnnasGuess, "RED")).isZero();
      passTurns(3 + 3 + 3 + 1);
      guess(dirk, "Dirk", dirksTerm);
      passTurns(1);
      viewWhere(ben, view -> contentIn(view).path("reveal").isObject());

      time.advanceBy(REVEAL);

      JsonNode result = ben.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(14);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(16);
    }
  }

  @Test
  void annasQuestionWhilePausedIsRejectedAndAfterResumingSheHas40SecondsAndTheRound10Minutes()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("whoAmI", MANY_QUESTIONS);
      anna.startEveningPastTheCard();
      ben.nextViewOfARound();
      time.advanceBy(Duration.ofSeconds(20));
      spokenQuestionOfAnnaAnsweredByBenAndCarla(anna, ben, carla, 1);
      time.advanceBy(Duration.ofSeconds(60 + 60));
      time.advanceBy(Duration.ofSeconds(20));
      spokenQuestionOfAnnaAnsweredByBenAndCarla(anna, ben, carla, 2);
      time.advanceBy(Duration.ofSeconds(60 + 60));
      time.advanceBy(Duration.ofSeconds(20));

      anna.pauseEvening();
      viewWhere(anna, WhoAmIEveningAcceptanceTest::isPaused);
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofMinutes(10));
      anna.resumeEvening();

      JsonNode resumed = viewWhere(anna, view -> !isPaused(view));
      assertThat(contentIn(resumed).get("turn").get("player").asString()).isEqualTo("Anna");
      assertThat(remainingTimeIn(resumed)).isEqualTo(Duration.ofSeconds(40));
      long resumedAt = resumed.get("serverTime").asLong();
      time.advanceBy(Duration.ofSeconds(40));
      for (int turn = 0; turn < 9; turn++) {
        time.advanceBy(Duration.ofSeconds(60));
      }
      time.advanceBy(Duration.ofSeconds(20));
      JsonNode reveal = viewWhere(anna, view -> contentIn(view).path("reveal").isObject());
      assertThat(reveal.get("match").get("round").get("timeLimitStart").asLong())
          .isEqualTo(resumedAt + Duration.ofMinutes(10).toMillis());
    }
  }

  @Test
  void whenTheRoomAdminRemovesAnnaWhileSheIsAtTurnCarlaIsAtTurnAtOnceWithHerFullTime()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port)) {
      startWithEmilJoiningLateAsRoomAdmin(anna, ben, carla, dirk, emil);

      emil.removePlayer("Anna");

      JsonNode carlasTurn = viewWhere(emil, view -> isAtTurn(view, "Carla"));
      assertThat(remainingTimeIn(carlasTurn)).isEqualTo(Duration.ofSeconds(60));
      assertThat(playerIn(contentIn(carlasTurn), "Carla").get("questionsUsed").asInt()).isZero();
    }
  }

  @Test
  void
      whenTheRoomAdminRemovesAnnaDuringTheVoteOnHerQuestionTheVoteEndsWithoutAnswerAndCarlaIsAtTurn()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port)) {
      startWithEmilJoiningLateAsRoomAdmin(anna, ben, carla, dirk, emil);
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      viewWhere(
          emil, view -> contentIn(view).path("turn").path("phase").asString().equals("VOTING"));

      emil.removePlayer("Anna");

      JsonNode carlasTurn = viewWhere(emil, view -> isAtTurn(view, "Carla"));
      assertThat(contentIn(carlasTurn).get("turn").get("phase").asString()).isEqualTo("ASKING");
      assertThat(contentIn(carlasTurn).get("lastResult").get("entry").get("answer").isNull())
          .isTrue();
    }
  }

  @Test
  void whenTheRoomAdminRemovesDirkTheLastVoterMissingTheVoteEndsAtOnceWithTheVotesOfBenAndCarla()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port)) {
      startWithEmilJoiningLateAsRoomAdmin(anna, ben, carla, dirk, emil);
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      viewWhere(
          ben, view -> contentIn(view).path("turn").path("phase").asString().equals("VOTING"));
      ben.actInRound("SUGGEST", null, 0);
      carla.actInRound("SUGGEST", null, 1);
      viewWhere(emil, view -> contentIn(view).path("turn").path("voted").size() == 2);

      emil.removePlayer("Dirk");

      JsonNode answered = viewWhere(emil, view -> isAtTurn(view, "Carla"));
      JsonNode result = contentIn(answered).get("lastResult");
      assertThat(result.get("player").asString()).isEqualTo("Anna");
      assertThat(result.get("entry").get("answer").asString()).isEqualTo("UNCLEAR");
      assertThat(result.get("entry").get("counts").get("yes").asInt()).isEqualTo(1);
      assertThat(result.get("entry").get("counts").get("no").asInt()).isEqualTo(1);
    }
  }

  @Test
  void whenOnlyAnnaAndBenTakePartAndTheRoomAdminRemovesBenTheRevealBegins() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("whoAmI");
      anna.startEveningPastTheCard();
      anna.nextViewOfARound();
      emil.joinRoom(code, "Emil", "BLUE");
      anna.handOverAdmin("Emil");
      viewWhere(emil, view -> RoomViews.adminsIn(view).contains("Emil"));

      emil.removePlayer("Ben");

      JsonNode reveal = viewWhere(emil, view -> contentIn(view).path("reveal").isObject());
      assertThat(contentIn(reveal).get("reveal").get("terms").findValuesAsString("player"))
          .containsExactly("Anna");
    }
  }

  @Test
  void fritzJoiningRedDuringTheRoundSeesTheTermsButIsNeverAtTurnNorVotesAndPlaysInTheNextRound()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("whoAmI");
      anna.addPlaylistEntry("whoAmI");
      anna.startEveningPastTheCard();
      JsonNode annasView = contentIn(anna.nextViewOfARound());
      String annasTerm = termIn(contentIn(carla.nextViewOfARound()), "Anna");
      String carlasTerm = termIn(annasView, "Carla");

      JsonNode fritzsView = contentIn(fritz.joinRoom(code, "Fritz", "RED"));
      assertThat(termIn(fritzsView, "Anna")).isEqualTo(annasTerm);
      assertThat(termIn(fritzsView, "Carla")).isEqualTo(carlasTerm);
      assertThat(fritzsView.get("players").findValuesAsString("nickname")).doesNotContain("Fritz");
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      viewWhere(
          fritz, view -> contentIn(view).path("turn").path("phase").asString().equals("VOTING"));
      fritz.actInRound("SUGGEST", null, 0);
      assertThat(fritz.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      carla.actInRound("SUGGEST", null, 0);
      guess(carla, "Carla", carlasTerm);
      guess(anna, "Anna", annasTerm);
      time.advanceBy(REVEAL);
      anna.nextViewIn("ROUND_BREAK");

      anna.startNextRound();

      JsonNode nextRound =
          viewWhere(fritz, view -> view.path("match").path("round").path("number").asInt() == 2);
      assertThat(contentIn(nextRound).get("players").findValuesAsString("nickname"))
          .containsExactlyInAnyOrder("Anna", "Carla", "Fritz");
    }
  }

  @Test
  void noTermOfTheFirstOfTwoRoundsOfWhoAmIComesUpInTheSecond() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      carla.joinRoom(code, "Carla", "BLUE");
      anna.addPlaylistEntry("whoAmI");
      anna.addPlaylistEntry("whoAmI");
      anna.startEveningPastTheCard();
      String annasTerm = termIn(contentIn(carla.nextViewOfARound()), "Anna");
      String carlasTerm = termIn(contentIn(anna.nextViewOfARound()), "Carla");
      guess(anna, "Anna", annasTerm);
      guess(carla, "Carla", carlasTerm);
      time.advanceBy(REVEAL);
      anna.nextViewIn("ROUND_BREAK");

      anna.startNextRound();

      JsonNode secondRound =
          viewWhere(anna, view -> view.path("match").path("round").path("number").asInt() == 2);
      assertThat(termIn(contentIn(secondRound), "Carla")).isNotIn(annasTerm, carlasTerm);
      assertThat(termIn(contentIn(carla.nextViewOfARound()), "Anna"))
          .isNotIn(annasTerm, carlasTerm);
    }
  }

  @Test
  void withOnly3SelectableTermsForFourPlayersTheRoundEndsAtOnceWithoutPointsAndTheEveningGoesOn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      anna.addPlaylistEntry("whoAmI");
      viewWhere(anna, view -> !view.get("playlist").isEmpty());
      jdbc.sql(
              "UPDATE whoami_terms SET enabled = (id IN ('wer-pr-0001', 'wer-ti-0096', 'wer-di-0006'))")
          .update();
      try {
        anna.startEveningPastTheCard();

        JsonNode result = anna.nextViewIn("RESULT");
        assertThat(RoomViews.pointsOf(result, "RED")).isZero();
        assertThat(RoomViews.pointsOf(result, "BLUE")).isZero();
      } finally {
        jdbc.sql("UPDATE whoami_terms SET enabled = true").update();
      }
    }
  }

  @Test
  void
      neitherAnnasDeviceNorTheSpectatorReceiveAnnasTermOrAFormOfItAndTheSpectatorOnlyCarlasGuessedTerm()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("whoAmI");
      anna.startEveningPastTheCard();
      JsonNode bensView = contentIn(ben.nextViewOfARound());
      String annasTerm = termIn(bensView, "Anna");
      String carlasTerm = termIn(bensView, "Carla");
      String bensTerm = termIn(contentIn(anna.nextViewOfARound()), "Ben");
      anna.actInRound("ANSWER", "Bin ich ein Mensch?", null);
      viewWhere(
          ben, view -> contentIn(view).path("turn").path("phase").asString().equals("VOTING"));
      ben.actInRound("SUGGEST", null, 0);
      carla.actInRound("SUGGEST", null, 1);
      viewWhere(carla, view -> isAtTurn(view, "Carla"));
      guess(carla, "Carla", carlasTerm);
      viewWhere(screen, view -> isAtTurn(view, "Ben"));
      viewWhere(anna, view -> isAtTurn(view, "Ben"));

      for (String form : formsOf(annasTerm)) {
        assertThat(String.join("\n", anna.everythingReceived())).doesNotContain("\"" + form + "\"");
        assertThat(String.join("\n", screen.everythingReceived()))
            .doesNotContain("\"" + form + "\"");
      }
      assertThat(String.join("\n", screen.everythingReceived()))
          .contains("\"" + carlasTerm + "\"")
          .doesNotContain("\"" + bensTerm + "\"");
    }
  }

  private List<String> formsOf(String term) {
    return jdbc.sql(
            "SELECT jsonb_array_elements_text(content->'accepted') FROM whoami_terms"
                + " WHERE content->>'term' = ?")
        .param(term)
        .query(String.class)
        .list();
  }

  private void startWithEmilJoiningLateAsRoomAdmin(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dirk,
      BrowserConnection emil)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dirk.joinRoom(code, "Dirk", "BLUE");
    anna.addPlaylistEntry("whoAmI");
    anna.startEveningPastTheCard();
    anna.nextViewOfARound();
    emil.joinRoom(code, "Emil", "BLUE");
    anna.handOverAdmin("Emil");
    viewWhere(emil, view -> RoomViews.adminsIn(view).contains("Emil"));
  }

  private static boolean isAtTurn(JsonNode view, String nickname) {
    return contentIn(view).path("turn").path("player").asString("").equals(nickname);
  }

  private static void spokenQuestionOfAnnaAnsweredByBenAndCarla(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection carla, int question)
      throws Exception {
    anna.actInRound("ANSWER", null, 1);
    viewWhere(
        ben,
        view ->
            contentIn(view).path("turn").path("phase").asString().equals("VOTING")
                && contentIn(view).path("histories").path("Anna").size() == question - 1);
    ben.actInRound("SUGGEST", null, 0);
    carla.actInRound("SUGGEST", null, 0);
    viewWhere(ben, view -> contentIn(view).path("histories").path("Anna").size() == question);
  }

  private static boolean isPaused(JsonNode view) {
    JsonNode pause = view.path("match").path("pause");
    return !pause.isMissingNode() && !pause.isNull();
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private void passTurns(int turns) {
    for (int turn = 0; turn < turns; turn++) {
      time.advanceBy(TURN);
    }
  }

  private static void guess(BrowserConnection device, String nickname, String term)
      throws Exception {
    device.actInRound("ANSWER", term, 2);
    viewWhere(
        device,
        view -> playerIn(contentIn(view), nickname).path("status").asString().equals("GUESSED"));
  }

  private static int pointsIn(JsonNode view, String nickname) {
    return playerIn(contentIn(view), nickname).path("points").asInt(-1);
  }

  private static String termIn(JsonNode content, String nickname) {
    return playerIn(content, nickname).get("term").asString();
  }

  private static JsonNode playerIn(JsonNode content, String nickname) {
    return content
        .path("players")
        .valueStream()
        .filter(player -> player.get("nickname").asString().equals(nickname))
        .findFirst()
        .orElse(MissingNode.getInstance());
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
