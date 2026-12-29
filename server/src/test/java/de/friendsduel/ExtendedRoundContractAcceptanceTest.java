package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.RecordingRound;
import de.friendsduel.round.RoundType;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ExtendedRoundContractAcceptanceTest {

  @TestConfiguration
  static class RecordingRoundProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }

    @Bean
    RoundType<?, ?> recordingRound() {
      return new RecordingRound();
    }
  }

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @Test
  void afterAPauseOfAMinuteEveryoneSeesTheFullTimeThatTheRoundTypeGivesAPlayerFromTheirAction()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));
      anna.pauseEvening();
      skipViews(1, anna, ben);
      time.advanceBy(Duration.ofMinutes(1));
      anna.resumeEvening();
      skipViews(1, anna, ben);

      ben.buzz();

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(remainingTimeIn(view)).isEqualTo(RecordingRound.TIME_TO_ANSWER);
      }
    }
  }

  @Test
  void
      whenTheRoundTypeGoesOnByItselfAfterThreeSecondsEveryoneSeesTheNextStepWithoutAnyRemainingTime()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(3));

      time.advanceBy(Duration.ofSeconds(3));

      for (var device : new BrowserConnection[] {anna, ben}) {
        assertThat(eventsOnceWokenUpIn(device.nextView())).isEqualTo(1);
        assertThat(String.join("\n", device.everythingReceived()))
            .doesNotContainPattern("\"deadline\":\\d");
      }
    }
  }

  @Test
  void
      aRoundTypeDueToGoOnWhileTheEveningIsPausedGoesOnExactlyOnceWhenTheTimeLeftHasPassedAfterResuming()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(3));
      time.advanceBy(Duration.ofSeconds(1));
      anna.pauseEvening();
      skipViews(1, anna, ben);

      time.advanceBy(Duration.ofMinutes(1));
      anna.expectNoFurtherMessage();
      anna.resumeEvening();
      skipViews(1, anna, ben);
      time.advanceBy(Duration.ofMillis(1_999));
      anna.expectNoFurtherMessage();
      time.advanceBy(Duration.ofMillis(1));

      for (var device : new BrowserConnection[] {anna, ben}) {
        assertThat(eventsOnceWokenUpIn(device.nextView())).isEqualTo(1);
      }
      time.advanceBy(Duration.ofMinutes(1));
      anna.expectNoFurtherMessage();
    }
  }

  @Test
  void theRoundTypeReceivesTheTypedTextWithoutSpacesAroundItAndAChosenNumber() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));
      ben.buzz();
      skipViews(1, anna, ben);

      ben.actInRound("ANSWER", "  Kölner Dom  ", 3);

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        JsonNode input = lastEventIn(view).get("input");
        assertThat(input.get("text").asString()).isEqualTo("Kölner Dom");
        assertThat(input.get("choice").asInt()).isEqualTo(3);
      }
    }
  }

  @Test
  void anActionInTheRoundWithoutAnActionIsNotUnderstood() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));

      ben.actInRound(null, "Kölner Dom", null);

      assertThat(ben.nextMessage().get("message").asString())
          .isEqualTo("Diese Nachricht verstehe ich nicht.");
    }
  }

  @Test
  void anEmptyOrOverlongAnswerIsRejectedWithAMessageWithoutBeingCountedAndThePlayerMayAnswerOn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));
      ben.buzz();
      skipViews(1, anna, ben);

      ben.actInRound("ANSWER", "   ", null);
      JsonNode empty = ben.nextMessage();
      ben.actInRound("ANSWER", "a".repeat(201), null);
      JsonNode overlong = ben.nextMessage();

      assertThat(empty.get("message").asString()).isEqualTo("Bitte gib eine Antwort ein.");
      assertThat(overlong.get("message").asString()).isEqualTo("Die Eingabe ist zu lang.");
      anna.expectNoFurtherMessage();
      ben.actInRound("ANSWER", "Kölner Dom", null);
      assertThat(lastEventIn(ben.nextView()).get("input").get("text").asString())
          .isEqualTo("Kölner Dom");
    }
  }

  @Test
  void anAnswerLongerThanTheRoundTypeAllowsShowsItsMessageWithoutBeingCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(
          anna,
          ben,
          """
          {"passesTurnOnLeaving":false,"wakeUpAfterSeconds":0,"maxAnswerLength":80,"takesLatePlayers":false}
          """);
      ben.buzz();
      skipViews(1, anna, ben);

      ben.actInRound("ANSWER", "a".repeat(90), null);

      assertThat(ben.nextMessage().get("message").asString())
          .isEqualTo(RecordingRound.ANSWER_TOO_LONG);
      anna.expectNoFurtherMessage();
    }
  }

  @Test
  void anAnswerOfAPlayerWhomTheRoundTypeAllowsNoAnswerRightNowIsNotCounted() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));
      ben.buzz();
      skipViews(1, anna, ben);

      anna.actInRound("ANSWER", "Kölner Dom", null);

      assertThat(anna.nextMessage().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      ben.expectNoFurtherMessage();
    }
  }

  @Test
  void
      anActionOnlyForTheRoomAdminIsOfferedOnlyToTheRoomAdminWithoutMakingThemAtTurnAndRejectedForOthers()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));

      ben.buzz();
      JsonNode viewOfAnna = anna.nextView();
      JsonNode viewOfBen = ben.nextView();
      ben.actInRound("ACCEPT_ANSWER", null, null);

      assertThat(ben.nextMessage().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      assertThat(roundIn(viewOfAnna).get("allowedActions").valueStream().map(JsonNode::asString))
          .containsExactly("ACCEPT_ANSWER");
      assertThat(roundIn(viewOfBen).get("allowedActions").valueStream().map(JsonNode::asString))
          .doesNotContain("ACCEPT_ANSWER");
      assertThat(roundIn(viewOfAnna).get("atTurn").valueStream().map(JsonNode::asString))
          .containsExactly("Ben");
      anna.expectNoFurtherMessage();
    }
  }

  @Test
  void whileTheEveningIsPausedAnActionOnlyForTheRoomAdminIsNeitherOfferedToNorTakenFromThem()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startRecordingRoundOfAnnaInRedAndBenInBlue(anna, ben, settingsWithWakeUpAfter(0));

      anna.pauseEvening();
      JsonNode pausedView = anna.nextView();
      anna.actInRound("ACCEPT_ANSWER", null, null);

      assertThat(roundIn(pausedView).get("allowedActions").isEmpty()).isTrue();
      assertThat(anna.nextMessage().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
    }
  }

  @Test
  void aTeammateOfTheAnsweringPlayerIsOfferedASuggestionThatReachesTheRoundTypeWithItsChoice()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      cleo.joinRoom(code, "Cleo", "BLUE");
      skipViews(1, anna, ben);
      anna.addPlaylistEntry("recordingRound", settingsWithWakeUpAfter(0));
      skipViews(1, anna, ben, cleo);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, cleo}) {
        device.nextMessageOfType("roundStarted");
      }
      ben.buzz();
      skipViews(1, anna, ben);
      JsonNode viewOfCleo = cleo.nextView();

      cleo.actInRound("SUGGEST", "  Feld drei ", 3);

      assertThat(roundIn(viewOfCleo).get("allowedActions").valueStream().map(JsonNode::asString))
          .containsExactly("SUGGEST");
      JsonNode suggestion = lastEventIn(anna.nextView());
      assertThat(suggestion.get("action").asString()).isEqualTo("SUGGEST");
      assertThat(suggestion.get("player").get("value").asString()).isEqualTo("Cleo");
      assertThat(suggestion.get("input").get("text").asString()).isEqualTo("Feld drei");
      assertThat(suggestion.get("input").get("choice").asInt()).isEqualTo(3);
    }
  }

  private static void startRecordingRoundOfAnnaInRedAndBenInBlue(
      BrowserConnection anna, BrowserConnection ben, String settings) throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "BLUE");
    anna.nextView();
    anna.addPlaylistEntry("recordingRound", settings);
    skipViews(1, anna, ben);
    anna.startEveningPastTheCard();
    anna.nextMessageOfType("roundStarted");
    ben.nextMessageOfType("roundStarted");
  }

  private static String settingsWithWakeUpAfter(int seconds) {
    return """
    {"passesTurnOnLeaving":false,"wakeUpAfterSeconds":%d,"maxAnswerLength":0,"takesLatePlayers":false}
    """
        .formatted(seconds);
  }

  private static JsonNode roundIn(JsonNode view) {
    return view.get("match").get("round");
  }

  private static JsonNode lastEventIn(JsonNode view) {
    JsonNode events = view.get("match").get("round").get("content").get("events");
    return events.get(events.size() - 1);
  }

  private static int eventsOnceWokenUpIn(JsonNode view) {
    JsonNode content = view.get("match").get("round").get("content");
    return content.get("wakeUpAt").isNull() ? content.get("events").size() : 0;
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }
}
