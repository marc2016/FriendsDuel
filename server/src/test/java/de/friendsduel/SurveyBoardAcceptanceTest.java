package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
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
import tools.jackson.databind.node.ObjectNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class SurveyBoardAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String TWO_QUESTIONS =
      """
      {"questions":2,"category":null,"categoryName":null,"boardSize":null,"buzzSeconds":15,
       "faceoffAnswerSeconds":25,"turnSeconds":40,"stealSeconds":60,"stealEnabled":true}
      """;
  private static final String ONE_QUESTION =
      """
      {"questions":1,"category":null,"categoryName":null,"boardSize":null,"buzzSeconds":15,
       "faceoffAnswerSeconds":25,"turnSeconds":40,"stealSeconds":60,"stealEnabled":true}
      """;
  private static final String THREE_QUESTIONS_OF_3_ANSWERS_WITHOUT_STEALING =
      """
      {"questions":3,"category":null,"categoryName":null,"boardSize":3,"buzzSeconds":15,
       "faceoffAnswerSeconds":25,"turnSeconds":40,"stealSeconds":60,"stealEnabled":false}
      """;
  private static final Duration INTRO = Duration.ofSeconds(4);
  private static final Duration VERDICT = Duration.ofSeconds(3);
  private static final Duration REVEAL_STEP = Duration.ofMillis(1200);
  private static final Duration REVEAL_END = Duration.ofSeconds(3);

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
  void
      duelOverActInRoundRevealsTheHitSlotToEveryoneWhileNoDeviceReceivesHiddenSlotsOrTheLaterQuestion()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      BrowserConnection[] everyone = {anna, ben, screen};
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      String questionText = contentIn(ben.nextView()).get("question").asString();
      skipViews(1, anna, screen);
      JsonNode current = questionWithText(asked, questionText);
      JsonNode later = asked.stream().filter(question -> question != current).findFirst().get();
      ben.actInRound("BUZZ", null, null);
      skipViews(1, everyone);

      ben.actInRound("ANSWER", answerAt(current, 2).get("text").asString(), null);

      for (var device : everyone) {
        JsonNode content = contentIn(device.nextView());
        JsonNode secondSlot = content.get("slots").get(1);
        assertThat(secondSlot.get("revealed").asBoolean()).isTrue();
        assertThat(secondSlot.get("text").asString())
            .isEqualTo(answerAt(current, 2).get("text").asString());
        assertThat(secondSlot.get("points").asInt())
            .isEqualTo(answerAt(current, 2).get("points").asInt());
        assertThat(content.get("lastResult").get("player").asString()).isEqualTo("Ben");
        assertThat(content.get("lastResult").get("outcome").asString()).isEqualTo("HIT");
      }
      time.advanceBy(VERDICT);
      skipViews(1, everyone);
      anna.actInRound("ANSWER", "Zzzz Quatsch", null);
      skipViews(1, everyone);
      time.advanceBy(VERDICT);
      for (var device : everyone) {
        assertThat(contentIn(device.nextView()).get("controlTeam").asString()).isEqualTo("BLUE");
      }
      for (var device : everyone) {
        assertNothingHiddenIn(device.everythingReceived(), current, later);
      }
    }
  }

  @Test
  void onlySpacesOrMoreThan80CharactersAreRejectedWithoutBeingCountedAndThePlayerStaysAtTurn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      time.advanceBy(INTRO);
      skipViews(1, anna, ben, screen);
      ben.actInRound("BUZZ", null, null);
      skipViews(1, anna, ben, screen);
      anna.skipEverythingSoFar();

      ben.actInRound("ANSWER", "   ", null);
      JsonNode onlySpaces = ben.nextRejection();
      ben.actInRound("ANSWER", "a".repeat(81), null);
      JsonNode tooLong = ben.nextRejection();

      assertThat(onlySpaces.get("message").asString()).isEqualTo("Bitte gib eine Antwort ein.");
      assertThat(tooLong.get("message").asString()).isEqualTo("Die Antwort ist zu lang.");
      anna.expectNoFurtherMessage();
      ben.actInRound("ANSWER", "Zzzz Quatsch", null);
      JsonNode lastResult = contentIn(ben.nextView()).get("lastResult");
      assertThat(lastResult.get("player").asString()).isEqualTo("Ben");
      assertThat(lastResult.get("input").asString()).isEqualTo("Zzzz Quatsch");
    }
  }

  @Test
  void roundOf3QuestionsWithMultiplier2CreditsTheDoubledPotsToTheEveningOnlyOnceItIsOver()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(
          anna, ben, screen, THREE_QUESTIONS_OF_3_ANSWERS_WITHOUT_STEALING, 2);
      List<JsonNode> asked = questionsAskedLast();

      int firstPot = questionWonByTheTeamOf(ben, anna, asked);
      JsonNode secondQuestion = viewWhere(anna, view -> phaseIn(view).equals("INTRO"));
      assertThat(pointsOf(secondQuestion, "RED")).isZero();
      assertThat(pointsOf(secondQuestion, "BLUE")).isZero();
      assertThat(contentIn(secondQuestion).get("questionNumber").asInt()).isEqualTo(2);
      assertThat(contentIn(secondQuestion).get("roundPoints").get("BLUE").asInt())
          .isEqualTo(firstPot);
      assertThat(contentIn(secondQuestion).get("roundPoints").get("RED").asInt()).isZero();
      int secondPot = questionWonByTheTeamOf(anna, anna, asked);
      viewWhere(anna, view -> phaseIn(view).equals("INTRO"));
      int thirdPot = questionWonByTheTeamOf(ben, anna, asked);

      JsonNode result = viewWhere(anna, view -> view.get("phase").asString().equals("RESULT"));
      assertThat(pointsOf(result, "RED")).isEqualTo(2 * secondPot);
      assertThat(pointsOf(result, "BLUE")).isEqualTo(2 * (firstPot + thirdPot));
    }
  }

  @Test
  void playerReloadingInTeamPlayWithTwoRevealedSlotsAndOneStrikeSeesTheSameQuestionPotAndStrike()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(ben, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
      ben.actInRound("BUZZ", null, null);
      viewWhere(ben, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      ben.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN"));
      ben.actInRound("ANSWER", answerAt(current, 2).get("text").asString(), null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN"));
      ben.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      JsonNode before = contentIn(viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN")));

      JsonNode reloaded = contentIn(benAgain.returnToSeat(ben.sessionKey()));

      assertThat(reloaded.get("question").asString()).isEqualTo(current.get("question").asString());
      assertThat(
              reloaded.get("slots").valueStream().filter(slot -> slot.get("revealed").asBoolean()))
          .extracting(slot -> slot.get("text").asString())
          .containsExactly(
              answerAt(current, 1).get("text").asString(),
              answerAt(current, 2).get("text").asString());
      assertThat(reloaded.get("pot").asInt())
          .isEqualTo(
              answerAt(current, 1).get("points").asInt()
                  + answerAt(current, 2).get("points").asInt());
      assertThat(reloaded.get("strikes").asInt()).isEqualTo(1);
      assertThat(reloaded).isEqualTo(before);
    }
  }

  @Test
  void suggestionWhileBlueStealsReachesEveryPlayerOfBlueButNoPlayerOfRedAndNoSpectator()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var dora = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      dora.joinRoom(code, "Dora", "BLUE");
      screen.watchRoom(code);
      anna.addPlaylistEntry("surveyBoard", TWO_QUESTIONS);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, dora, screen}) {
        device.nextMessageOfType("roundStarted");
      }
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(anna, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
      anna.actInRound("BUZZ", null, null);
      viewWhere(anna, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      anna.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(anna, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      threeWrongAnswersBy(anna);
      viewWhere(anna, view -> phaseIn(view).equals("STEALING"));

      dora.actInRound("SUGGEST", "Zzzz Vorschlag", null);

      for (var blue : List.of(ben, dora)) {
        JsonNode suggestions =
            contentIn(viewWhere(blue, view -> !contentIn(view).get("suggestions").isEmpty()))
                .get("suggestions");
        assertThat(suggestions).hasSize(1);
        assertThat(suggestions.get(0).get("player").asString()).isEqualTo("Dora");
        assertThat(suggestions.get(0).get("text").asString()).isEqualTo("Zzzz Vorschlag");
      }
      ben.actInRound("ANSWER", "Zzzz Quatsch", null);
      for (var notStealing : List.of(anna, screen)) {
        viewWhere(notStealing, view -> phaseIn(view).equals("VERDICT"));
        assertThat(String.join("\n", notStealing.everythingReceived()))
            .doesNotContain("Zzzz Vorschlag");
      }
    }
  }

  @Test
  void roomAdminAcceptsBensWrongAnswerWithAHiddenSlotWhileBenAndThePausedEveningAreRejected()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      BrowserConnection[] everyone = {anna, ben, screen};
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(anna, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
      JsonNode later = asked.stream().filter(question -> question != current).findFirst().get();
      ben.actInRound("BUZZ", null, null);
      for (var device : everyone) {
        viewWhere(device, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      }
      ben.actInRound("ANSWER", "Zzzz Quatsch", null);
      JsonNode annaSeesVerdict = viewWhere(anna, view -> phaseIn(view).equals("VERDICT"));
      JsonNode benSeesVerdict = viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      JsonNode correction = contentIn(annaSeesVerdict).get("correction");
      assertThat(correction.get("player").asString()).isEqualTo("Ben");
      assertThat(correction.get("input").asString()).isEqualTo("Zzzz Quatsch");
      assertThat(correction.get("hiddenPositions").valueStream().map(JsonNode::asInt))
          .containsExactlyElementsOf(
              IntStream.rangeClosed(1, current.get("answers").size()).boxed().toList());
      assertThat(allowedActionsIn(annaSeesVerdict)).contains("ACCEPT_ANSWER");
      assertThat(allowedActionsIn(benSeesVerdict)).doesNotContain("ACCEPT_ANSWER");

      ben.actInRound("ACCEPT_ANSWER", null, 2);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
      anna.pauseEvening();
      viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      anna.actInRound("ACCEPT_ANSWER", null, 2);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      anna.resumeEvening();
      viewWhere(anna, view -> view.get("match").get("pause").isNull());

      anna.actInRound("ACCEPT_ANSWER", null, 2);

      for (var device : everyone) {
        JsonNode content =
            contentIn(
                viewWhere(
                    device,
                    view ->
                        !contentIn(view).get("lastResult").isNull()
                            && contentIn(view)
                                .get("lastResult")
                                .get("outcome")
                                .asString()
                                .equals("ACCEPTED")));
        assertThat(content.get("lastResult").get("player").asString()).isEqualTo("Ben");
        assertThat(content.get("lastResult").get("input").asString()).isEqualTo("Zzzz Quatsch");
        assertThat(content.get("slots").get(1).get("text").asString())
            .isEqualTo(answerAt(current, 2).get("text").asString());
        assertThat(content.get("correction").isNull()).isTrue();
      }
      for (var device : everyone) {
        assertNothingHiddenIn(device.everythingReceived(), current, later);
      }
    }
  }

  @Test
  void answerOfBenAtTurnWhilePausedIsNotJudgedAndAfterResumingBenIsAtTurnWith12SecondsLeft()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(ben, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
      ben.actInRound("BUZZ", null, null);
      viewWhere(ben, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      ben.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      viewWhere(ben, view -> phaseIn(view).equals("TEAM_TURN"));
      time.advanceBy(Duration.ofSeconds(28));
      anna.pauseEvening();
      viewWhere(ben, view -> !view.get("match").get("pause").isNull());
      anna.skipEverythingSoFar();

      ben.actInRound("ANSWER", answerAt(current, 2).get("text").asString(), null);

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      anna.expectNoFurtherMessage();
      time.advanceBy(Duration.ofMinutes(1));
      anna.resumeEvening();
      JsonNode resumed = viewWhere(ben, view -> view.get("match").get("pause").isNull());
      assertThat(phaseIn(resumed)).isEqualTo("TEAM_TURN");
      assertThat(contentIn(resumed).get("actor").asString()).isEqualTo("Ben");
      assertThat(contentIn(resumed).get("slots").get(1).get("revealed").asBoolean()).isFalse();
      assertThat(allowedActionsIn(resumed)).contains("ANSWER");
      assertThat(remainingTimeIn(resumed)).isEqualTo(Duration.ofSeconds(12));
    }
  }

  @Test
  void removingBenAtTurnInTeamPlayCountsAsHisTimeRunningOutAndBenNeverComesAgainInTheQuestion()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var cem = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "RED");
      cem.joinRoom(code, "Cem", "BLUE");
      anna.addPlaylistEntry("surveyBoard", TWO_QUESTIONS);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, carla, cem}) {
        device.nextMessageOfType("roundStarted");
      }
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(anna, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
      anna.actInRound("BUZZ", null, null);
      viewWhere(anna, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      anna.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(anna, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      JsonNode benAtTurn = viewWhere(carla, view -> phaseIn(view).equals("TEAM_TURN"));
      assertThat(contentIn(benAtTurn).get("actor").asString()).isEqualTo("Ben");
      for (var device : List.of(anna, cem)) {
        viewWhere(device, view -> phaseIn(view).equals("TEAM_TURN"));
      }

      anna.removePlayer("Ben");

      for (var device : List.of(anna, carla, cem)) {
        JsonNode verdict = contentIn(viewWhere(device, view -> phaseIn(view).equals("VERDICT")));
        assertThat(verdict.get("lastResult").get("player").asString()).isEqualTo("Ben");
        assertThat(verdict.get("lastResult").get("outcome").asString()).isEqualTo("TIME_UP");
        assertThat(verdict.get("strikes").asInt()).isEqualTo(1);
      }
      time.advanceBy(VERDICT);
      JsonNode carlaAtTurn = viewWhere(carla, view -> phaseIn(view).equals("TEAM_TURN"));
      assertThat(contentIn(carlaAtTurn).get("actor").asString()).isEqualTo("Carla");
      carla.actInRound("ANSWER", answerAt(current, 2).get("text").asString(), null);
      viewWhere(carla, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      JsonNode annaAtTurn = viewWhere(carla, view -> phaseIn(view).equals("TEAM_TURN"));
      assertThat(contentIn(annaAtTurn).get("actor").asString()).isEqualTo("Anna");
      anna.actInRound("ANSWER", answerAt(current, 3).get("text").asString(), null);
      viewWhere(carla, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      JsonNode carlaAgain = viewWhere(carla, view -> phaseIn(view).equals("TEAM_TURN"));
      assertThat(contentIn(carlaAgain).get("actor").asString()).isEqualTo("Carla");
    }
  }

  @Test
  void fritzJoiningRedDuringTheRoundIsNeitherAtTurnNorMaySuggestButPlaysInTheNextRound()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addPlaylistEntry("surveyBoard", ONE_QUESTION);
      anna.addPlaylistEntry("surveyBoard", ONE_QUESTION);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben}) {
        device.nextMessageOfType("roundStarted");
      }
      List<JsonNode> asked = questionsAskedLast();
      time.advanceBy(INTRO);
      JsonNode buzzing = viewWhere(ben, view -> phaseIn(view).equals("BUZZING"));
      JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());

      fritz.joinRoom(code, "Fritz", "RED");

      ben.actInRound("BUZZ", null, null);
      viewWhere(ben, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      ben.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
      viewWhere(ben, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      threeWrongAnswersBy(ben);
      JsonNode annaSeesStealing = viewWhere(anna, view -> phaseIn(view).equals("STEALING"));
      JsonNode fritzSeesStealing = viewWhere(fritz, view -> phaseIn(view).equals("STEALING"));
      assertThat(allowedActionsIn(annaSeesStealing)).contains("SUGGEST", "ANSWER");
      assertThat(allowedActionsIn(fritzSeesStealing)).isEmpty();
      fritz.actInRound("SUGGEST", "Zzzz Vorschlag", null);
      fritz.nextRejection();
      anna.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(anna, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      JsonNode afterTheSteal;
      do {
        time.advanceBy(REVEAL_END);
        afterTheSteal = anna.nextView();
      } while (!afterTheSteal.get("phase").asString().equals("ROUND_BREAK"));

      anna.startNextRound();

      fritz.nextMessageOfType("roundStarted");
      time.advanceBy(INTRO);
      JsonNode nextRound =
          viewWhere(
              fritz,
              view ->
                  view.get("match").get("round").get("number").asInt() == 2
                      && phaseIn(view).equals("BUZZING"));
      assertThat(contentIn(nextRound).get("front").get("RED").asString()).isEqualTo("Fritz");
      assertThat(allowedActionsIn(nextRound)).contains("BUZZ");
    }
  }

  @Test
  void annasMissInTheDuelAcceptedAsTheTopAnswerGivesRedControlOnceTheVerdictIsOver()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, TWO_QUESTIONS);
      time.advanceBy(INTRO);
      viewWhere(anna, view -> phaseIn(view).equals("BUZZING"));
      anna.actInRound("BUZZ", null, null);
      viewWhere(anna, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
      anna.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(anna, view -> phaseIn(view).equals("VERDICT"));

      anna.actInRound("ACCEPT_ANSWER", null, 1);

      viewWhere(
          anna,
          view ->
              !contentIn(view).get("lastResult").isNull()
                  && contentIn(view)
                      .get("lastResult")
                      .get("outcome")
                      .asString()
                      .equals("ACCEPTED"));
      time.advanceBy(VERDICT);
      JsonNode teamTurn = viewWhere(anna, view -> phaseIn(view).equals("TEAM_TURN"));
      assertThat(contentIn(teamTurn).get("controlTeam").asString()).isEqualTo("RED");
      assertThat(contentIn(teamTurn).get("actor").asString()).isEqualTo("Anna");
    }
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  private static List<String> allowedActionsIn(JsonNode view) {
    return view.get("match")
        .get("round")
        .get("allowedActions")
        .valueStream()
        .map(JsonNode::asString)
        .toList();
  }

  private void threeWrongAnswersBy(BrowserConnection atTurn) throws Exception {
    for (int strike = 1; strike <= 3; strike++) {
      viewWhere(atTurn, view -> phaseIn(view).equals("TEAM_TURN"));
      atTurn.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(atTurn, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
    }
  }

  private int questionWonByTheTeamOf(
      BrowserConnection buzzer, BrowserConnection watcher, List<JsonNode> asked) throws Exception {
    time.advanceBy(INTRO);
    JsonNode buzzing = viewWhere(watcher, view -> phaseIn(view).equals("BUZZING"));
    JsonNode current = questionWithText(asked, contentIn(buzzing).get("question").asString());
    buzzer.actInRound("BUZZ", null, null);
    viewWhere(watcher, view -> phaseIn(view).equals("FACEOFF_ANSWER"));
    buzzer.actInRound("ANSWER", answerAt(current, 1).get("text").asString(), null);
    viewWhere(watcher, view -> phaseIn(view).equals("VERDICT"));
    time.advanceBy(VERDICT);
    viewWhere(watcher, view -> phaseIn(view).equals("TEAM_TURN"));
    for (int strike = 1; strike <= 3; strike++) {
      buzzer.actInRound("ANSWER", "Zzzz Quatsch", null);
      viewWhere(watcher, view -> phaseIn(view).equals("VERDICT"));
      time.advanceBy(VERDICT);
      watcher.nextView();
    }
    time.advanceBy(REVEAL_STEP);
    watcher.nextView();
    time.advanceBy(REVEAL_STEP);
    JsonNode allRevealed = watcher.nextView();
    assertThat(contentIn(allRevealed).get("slots").valueStream())
        .allMatch(slot -> slot.get("revealed").asBoolean());
    time.advanceBy(REVEAL_END);
    return answerAt(current, 1).get("points").asInt();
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

  private static int pointsOf(JsonNode view, String team) {
    return view.get("match")
        .get("scores")
        .valueStream()
        .filter(score -> score.get("team").asString().equals(team))
        .findFirst()
        .orElseThrow()
        .get("points")
        .asInt();
  }

  /** An answer can also be the name of a game, such as "Tabu", which every room view lists. */
  private static String withoutTheListOfGames(String message) {
    JsonNode read = JSON.readTree(message);
    return read instanceof ObjectNode view && view.has("roundTypes")
        ? view.without("roundTypes").toString()
        : message;
  }

  private static void assertNothingHiddenIn(
      List<String> received, JsonNode current, JsonNode later) {
    // The questions are drawn at random, and an answer can be the name of a team, such as "Blau".
    String everything =
        received.stream()
            .map(SurveyBoardAcceptanceTest::withoutTheListOfGames)
            .collect(Collectors.joining("\n"))
            .replaceAll("\"(name|nickname|player)\":\"[^\"]*\"", "");
    assertThat(everything).doesNotContain(later.get("question").asString());
    List<JsonNode> answers = sortedAnswers(current);
    // An answer can also be the name of a field, such as "admin", so only values count.
    for (int position = 1; position <= answers.size(); position++) {
      if (position != 2) {
        assertThat(everything)
            .doesNotContainPattern(
                Pattern.quote("\"" + answers.get(position - 1).get("text").asString() + "\"")
                    + "(?!:)");
      }
    }
    for (String message : received) {
      JsonNode round = JSON.readTree(message).path("match").path("round");
      round
          .path("content")
          .path("slots")
          .valueStream()
          .filter(slot -> !slot.get("revealed").asBoolean())
          .forEach(slot -> {
            assertThat(slot.get("text").isNull()).isTrue();
            assertThat(slot.get("points").isNull()).isTrue();
          });
    }
  }

  private void startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(
      BrowserConnection anna, BrowserConnection ben, BrowserConnection screen, String settings)
      throws Exception {
    startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(anna, ben, screen, settings, 1);
  }

  private void startSurveyBoardOfAnnaInRedAndBenInBlueWatchedByAScreen(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection screen,
      String settings,
      int multiplier)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextView();
    screen.watchRoom(code);
    anna.addPlaylistEntry("surveyBoard", settings);
    skipViews(1, anna, ben, screen);
    if (multiplier != 1) {
      // Setting the multiplier it already has changes nothing and brings no view.
      anna.setMultiplier(0, multiplier);
      skipViews(1, anna, ben, screen);
    }
    anna.startEveningPastTheCard();
    for (var device : new BrowserConnection[] {anna, ben, screen}) {
      device.nextMessageOfType("roundStarted");
    }
  }

  private List<JsonNode> questionsAskedLast() {
    return jdbc
        .sql(
            """
            SELECT content::text FROM questions JOIN question_usage ON question_id = id
            WHERE last_asked_at = (SELECT max(last_asked_at) FROM question_usage)
            """)
        .query(String.class)
        .list()
        .stream()
        .map(JSON::readTree)
        .toList();
  }

  private static JsonNode questionWithText(List<JsonNode> questions, String text) {
    return questions.stream()
        .filter(question -> question.get("question").asString().equals(text))
        .findFirst()
        .orElseThrow();
  }

  private static JsonNode answerAt(JsonNode question, int position) {
    return sortedAnswers(question).get(position - 1);
  }

  private static List<JsonNode> sortedAnswers(JsonNode question) {
    return question
        .get("answers")
        .valueStream()
        .sorted(
            Comparator.comparingInt((JsonNode answer) -> answer.get("points").asInt()).reversed())
        .toList();
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.get("match").get("round").get("content");
  }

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
  void roomAdminCanChooseTheWholeCatalogOrOneOfThe9CategoriesWithSelectableQuestionsByName()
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
              "IT & Nerdkram",
              "Film, Musik & Medien");
      assertThat(categories.findValuesAsString("id")).hasSize(9).contains("it");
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
