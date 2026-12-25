package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without rooms and reports.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {
      "friendsduel.site-admin.secret=" + ProblemReportAcceptanceTest.SECRET,
      "friendsduel.intro.enabled=false",
      "friendsduel.break.way-back=0s"
    })
class ProblemReportAcceptanceTest {

  static final String SECRET = "Sesam öffne dich";

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void aReportFromTheLobbyReachesTheSiteAdminWithPlayerRoomAndDevice() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");

      assertThat(ask(anna, message("beginReport"), "reportBegun").get("aboutContent").asBoolean())
          .isFalse();
      ask(anna, report("NOT_WORKING", " Der Knopf klemmt. "), "reportReceived");

      siteAdmin.signInAsSiteAdmin(SECRET);
      JsonNode view = ask(siteAdmin, message("showReports"), "reportsView");
      assertThat(view.get("open").asInt()).isEqualTo(1);
      JsonNode report = view.get("reports").get(0);
      assertThat(report.get("kind").asString()).isEqualTo("NOT_WORKING");
      assertThat(report.get("room").asString()).isEqualTo(code);
      assertThat(report.get("nickname").asString()).isEqualTo("Anna");
      assertThat(report.get("message").asString()).isEqualTo("Der Knopf klemmt.");
      assertThat(report.get("device").asString()).isEqualTo("390 × 844, Test");
      assertThat(report.get("game").isNull()).isTrue();
      assertThat(report.get("entries").isEmpty()).isTrue();
    }
  }

  @Test
  void aWrongQuestionIsTheOneShownWhenTheFormWasOpenedAndStaysSecretUntilTheRoundIsOver()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoomWaitingForView(code, "Ben", "BLUE");
      anna.addPlaylistEntry("estimationDuel");
      anna.addPlaylistEntry("estimationDuel");
      anna.startEveningPastTheCard();
      String question = questionIn(ben.nextViewIn("ROUND"));

      JsonNode begun = ask(ben, message("beginReport"), "reportBegun");
      assertThat(begun.get("aboutContent").asBoolean()).isTrue();
      assertThat(begun.size()).isEqualTo(2);
      time.advanceBy(Duration.ofMinutes(5)); // to the solution
      time.advanceBy(Duration.ofMinutes(1)); // to the next question
      ben.nextViewWhere(view -> !question.equals(questionIn(view)));
      ask(ben, report("WRONG_CONTENT", null), "reportReceived");

      siteAdmin.signInAsSiteAdmin(SECRET);
      JsonNode during = ask(siteAdmin, message("showReports"), "reportsView").get("reports").get(0);
      assertThat(during.get("entriesHidden").asBoolean()).isTrue();
      assertThat(during.get("entries").isEmpty()).isTrue();
      assertThat(during.get("gameName").asString()).isEqualTo("Schätzduell");

      anna.skipRound();
      ben.nextViewIn("ROUND_BREAK");
      JsonNode after = ask(siteAdmin, message("showReports"), "reportsView").get("reports").get(0);
      assertThat(after.get("entriesHidden").asBoolean()).isFalse();
      assertThat(after.get("entries").get(0).get("text").asString())
          .startsWith(question)
          .contains("Antwort: ");
    }
  }

  @Test
  void aReportNeedsATextAndAWrongQuestionNeedsAQuestion() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var stranger = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      assertThat(rejection(anna, report("OTHER", "  ")))
          .isEqualTo("Bitte beschreib kurz, was los ist.");
      assertThat(rejection(anna, report("OTHER", "x".repeat(301))))
          .isEqualTo("Die Meldung darf höchstens 300 Zeichen lang sein.");
      assertThat(rejection(anna, report("WRONG_CONTENT", "Stimmt nicht")))
          .isEqualTo("Gerade ist keine Frage im Spiel.");
      assertThat(rejection(anna, message("sendReport", "\"text\":\"Hallo\"")))
          .isEqualTo("Bitte wähle aus, worum es geht.");
      assertThat(rejection(stranger, report("OTHER", "Hallo")))
          .isEqualTo("Du bist in keinem Raum.");
    }
  }

  @Test
  void aRoomCannotFloodTheSiteAdmin() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      for (int sent = 0; sent < 20; sent++) {
        ask(anna, report("OTHER", "Hallo"), "reportReceived");
      }

      assertThat(rejection(anna, report("OTHER", "Hallo")))
          .startsWith("Aus diesem Raum kamen gerade schon viele Meldungen.");

      time.advanceBy(Duration.ofMinutes(61));
      ask(anna, report("OTHER", "Hallo"), "reportReceived");
    }
  }

  @Test
  void theSiteAdminSettlesAReportAndOpensItAgainAndASettledOneGoesAfter90Days() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var siteAdmin = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      ask(anna, report("OTHER", "Eins"), "reportReceived");
      time.advanceBy(Duration.ofSeconds(1));
      ask(anna, report("OTHER", "Zwei"), "reportReceived");
      siteAdmin.signInAsSiteAdmin(SECRET);
      JsonNode reports = ask(siteAdmin, message("showReports"), "reportsView").get("reports");
      assertThat(messagesIn(reports)).containsExactly("Zwei", "Eins");
      long second = reports.get(0).get("id").asLong();

      JsonNode settled = ask(siteAdmin, settle(second, true), "reportsView");

      assertThat(settled.get("open").asInt()).isEqualTo(1);
      assertThat(messagesIn(settled.get("reports"))).containsExactly("Eins", "Zwei");
      assertThat(settled.get("reports").get(1).get("doneBy").asString()).isEqualTo("Geheimnis");
      assertThat(
              ask(siteAdmin, message("showAdminLog"), "adminLogView")
                  .get("entries")
                  .get(0)
                  .get("text")
                  .asString())
          .isEqualTo("Meldung %d erledigt".formatted(second));

      assertThat(ask(siteAdmin, settle(second, false), "reportsView").get("open").asInt())
          .isEqualTo(2);
      ask(siteAdmin, settle(second, true), "reportsView");
      time.advanceBy(Duration.ofDays(91));
      assertThat(messagesIn(ask(siteAdmin, message("showReports"), "reportsView").get("reports")))
          .containsExactly("Eins");
      assertThat(rejection(siteAdmin, settle(second, false)))
          .isEqualTo("Diese Meldung gibt es nicht mehr.");
    }
  }

  @Test
  void onlyTheSiteAdminSeesAndSettlesReports() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      for (String request : new String[] {message("showReports"), settle(1, true)}) {
        assertThat(rejection(anna, request)).isEqualTo("Das darf nur der Hauptadmin.");
      }
    }
  }

  private static String questionIn(JsonNode view) {
    JsonNode round = view.get("match").get("round");
    return round.isNull() ? "" : round.get("content").get("question").asString();
  }

  private static Stream<String> messagesIn(JsonNode reports) {
    return reports.valueStream().map(report -> report.get("message").asString());
  }

  private static JsonNode ask(BrowserConnection device, String request, String answer)
      throws Exception {
    device.send(request);
    return device.nextMessageOfType(answer);
  }

  private static String rejection(BrowserConnection device, String request) throws Exception {
    return ask(device, request, "rejected").get("message").asString();
  }

  private static String report(String kind, String text) {
    return message(
        "sendReport",
        "\"kind\":\"%s\",\"text\":%s,\"device\":\"390 × 844, Test\""
            .formatted(kind, text == null ? "null" : "\"" + text + "\""));
  }

  private static String settle(long id, boolean done) {
    return message("settleReport", "\"id\":%d,\"done\":%s".formatted(id, done));
  }

  private static String message(String type, String... fields) {
    return "{\"type\":\"" + type + "\"" + (fields.length == 0 ? "" : "," + fields[0]) + "}";
  }
}
