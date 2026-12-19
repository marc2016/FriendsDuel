package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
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

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MajorityGameEveningAcceptanceTest {

  private static final Duration REVEAL = Duration.ofSeconds(15);
  private static final Duration TWELVE_SECONDS = Duration.ofSeconds(12);
  private static final String ONE_QUESTION =
      """
      {"questions":1,"pack":null,"packName":null,"secondsToAnswer":30,"points":12}
      """;
  private static final String THREE_QUESTIONS =
      """
      {"questions":3,"pack":null,"packName":null,"secondsToAnswer":30,"points":12}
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
  void annasAnswerWhileTheRoomAdminHasPausedWithTwelveSecondsLeftIsRejectedAndTwelveSecondsRemain()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      jdbc.sql("UPDATE majority_questions SET enabled = (id = 'maj-al-0001')").update();
      try {
        startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
        time.advanceBy(Duration.ofSeconds(30).minus(TWELVE_SECONDS));

        anna.pauseEvening();
        viewWhere(anna, view -> !view.get("match").get("pause").isNull());
        anna.actInRound("ANSWER", "Milch", null);
        assertThat(anna.nextRejection().get("message").asString())
            .isEqualTo("Das Spiel ist angehalten.");
        time.advanceBy(Duration.ofMinutes(5));
        anna.resumeEvening();

        JsonNode resumed = viewWhere(anna, view -> view.get("match").get("pause").isNull());
        assertThat(contentIn(resumed).get("question").asString())
            .isEqualTo("Nenne etwas, das man im Kühlschrank fast immer hat.");
        assertThat(remainingTimeIn(resumed)).isEqualTo(TWELVE_SECONDS);
        assertThat(contentIn(resumed).get("answered")).isEmpty();
      } finally {
        jdbc.sql("UPDATE majority_questions SET enabled = true").update();
      }
    }
  }

  @Test
  void aMergeWhileTheRoomAdminHasPausedTheRevealIsRejectedAndTheRevealKeepsItsTimeLeft()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      JsonNode reveal = viewWhere(anna, view -> !contentIn(view).get("reveal").isNull());
      time.advanceBy(Duration.ofSeconds(5));

      anna.pauseEvening();
      viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      anna.actInRound("ACCEPT_ANSWER", null, firstGroupNumberIn(reveal));
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofMinutes(5));
      anna.resumeEvening();

      JsonNode resumed = viewWhere(anna, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(REVEAL.minusSeconds(5));
      assertThat(contentIn(resumed).get("reveal").get("selectedGroup").isNull()).isTrue();
    }
  }

  @Test
  void fritzJoiningRedDuringTheRoundMayNotAnswerAndDoesNotCountButPlaysInTheNextRound()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = roomOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
      anna.addPlaylistEntry("majorityGame", ONE_QUESTION);
      anna.addPlaylistEntry("majorityGame", ONE_QUESTION);
      startEvening(anna, ben, emil, carla, dirk);

      fritz.joinRoom(code, "Fritz", "RED");
      fritz.actInRound("ANSWER", "Zzzz Eins", null);
      assertThat(fritz.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      JsonNode reveal = contentIn(viewWhere(anna, view -> !contentIn(view).get("reveal").isNull()));
      assertThat(reveal.get("players").findValuesAsString("nickname")).doesNotContain("Fritz");
      assertThat(reveal.get("reveal").get("points").get("RED").asInt()).isEqualTo(8);
      time.advanceBy(REVEAL);
      viewWhere(anna, view -> view.get("phase").asString().equals("ROUND_BREAK"));

      anna.startNextRound();
      viewWhere(fritz, view -> view.get("match").get("round").get("number").asInt() == 2);
      fritz.actInRound("ANSWER", "Zzzz Eins", null);

      JsonNode afterFritzAnswered =
          contentIn(viewWhere(anna, view -> !contentIn(view).get("answered").isEmpty()));
      assertThat(afterFritzAnswered.get("players").findValuesAsString("nickname"))
          .contains("Fritz");
      assertThat(afterFritzAnswered.get("answered").valueStream().map(JsonNode::asString))
          .containsExactly("Fritz");
    }
  }

  private static int firstGroupNumberIn(JsonNode view) {
    return contentIn(view).get("reveal").get("groups").get(0).get("number").asInt();
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
  }

  @Test
  void whenTheRoomAdminRemovesDirkTheLastPlayerMissingTheRevealBeginsAndBlueCountsOnlyCarla()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);

      anna.removePlayer("Dirk");

      JsonNode reveal =
          contentIn(viewWhere(anna, view -> !contentIn(view).get("reveal").isNull())).get("reveal");
      assertThat(reveal.get("points").get("RED").asInt()).isEqualTo(8);
      assertThat(reveal.get("points").get("BLUE").asInt()).isEqualTo(12);
    }
  }

  @Test
  void
      whenDirkIsRemovedDuringTheFirstRevealTheSecondRevealBeginsOnceTheOthersAnsweredAndTheFirstPointsStay()
          throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var emil = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
      anna.actInRound("ANSWER", "Zzzz Eins", null);
      ben.actInRound("ANSWER", "Zzzz Eins", null);
      emil.actInRound("ANSWER", "Zzzz Zwei", null);
      carla.actInRound("ANSWER", "Zzzz Eins", null);
      dirk.actInRound("ANSWER", "Zzzz Drei", null);
      JsonNode firstReveal =
          contentIn(viewWhere(anna, view -> !contentIn(view).get("reveal").isNull()));
      assertThat(firstReveal.get("roundPoints").get("RED").asInt()).isEqualTo(8);
      assertThat(firstReveal.get("roundPoints").get("BLUE").asInt()).isEqualTo(6);

      anna.removePlayer("Dirk");
      time.advanceBy(REVEAL);
      viewWhere(anna, view -> contentIn(view).get("questionNumber").asInt() == 2);
      anna.actInRound("ANSWER", "Zzzz Vier", null);
      ben.actInRound("ANSWER", "Zzzz Vier", null);
      emil.actInRound("ANSWER", "Zzzz Vier", null);
      carla.actInRound("ANSWER", "Zzzz Vier", null);

      JsonNode secondReveal =
          contentIn(viewWhere(anna, view -> !contentIn(view).get("reveal").isNull()));
      assertThat(secondReveal.get("questionNumber").asInt()).isEqualTo(2);
      assertThat(secondReveal.get("reveal").get("points").get("RED").asInt()).isEqualTo(12);
      assertThat(secondReveal.get("reveal").get("points").get("BLUE").asInt()).isEqualTo(12);
      assertThat(secondReveal.get("roundPoints").get("RED").asInt()).isEqualTo(8 + 12);
      assertThat(secondReveal.get("roundPoints").get("BLUE").asInt()).isEqualTo(6 + 12);
    }
  }

  private void startMajorityWinsOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection emil,
      BrowserConnection carla,
      BrowserConnection dirk)
      throws Exception {
    roomOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(anna, ben, emil, carla, dirk);
    anna.addPlaylistEntry("majorityGame", THREE_QUESTIONS);
    startEvening(anna, ben, emil, carla, dirk);
  }

  private static String roomOfAnnaBenAndEmilInRedAndCarlaAndDirkInBlue(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection emil,
      BrowserConnection carla,
      BrowserConnection dirk)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    emil.joinRoom(code, "Emil", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dirk.joinRoom(code, "Dirk", "BLUE");
    return code;
  }

  private static void startEvening(BrowserConnection admin, BrowserConnection... others)
      throws Exception {
    admin.startEveningPastTheCard();
    admin.nextMessageOfType("roundStarted");
    for (var device : others) {
      device.nextMessageOfType("roundStarted");
    }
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
}
