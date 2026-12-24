package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
class PictureWhispersAcceptanceTest {

  private static final String STROKE = "1:2:0a0b0c0d";

  @TestConfiguration
  static class ArtificialTimeProvided {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @LocalServerPort private int port;
  @Autowired private JdbcClient jdbc;
  @Autowired private ArtificialTime time;

  @Test
  void whileEveryoneDrawsAndDescribesASentenceOnlyReachesWhoWroteAndWhoDrawsIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = fourSatDown(anna, ben, carla, dennis);
      screen.watchRoom(code);
      Map<String, BrowserConnection> players = new LinkedHashMap<>();
      players.put("Anna", anna);
      players.put("Ben", ben);
      players.put("Carla", carla);
      players.put("Dennis", dennis);
      anna.addPlaylistEntry("pictureWhispers");
      anna.startEveningPastTheCard();

      Map<String, String> sentences = new LinkedHashMap<>();
      for (var player : players.entrySet()) {
        JsonNode offer =
            contentIn(player.getValue().nextViewWhere(phaseIs("CHOOSING"))).get("offer");
        sentences.put(player.getKey(), offer.get("sentences").get(1).asString());
      }
      for (BrowserConnection player : players.values()) {
        player.actInRound("SUGGEST", null, 2);
      }
      Map<String, String> drawers = new LinkedHashMap<>();
      for (var player : players.entrySet()) {
        JsonNode task = contentIn(player.getValue().nextViewWhere(phaseIs("PASSING"))).get("task");
        String owner = task.get("chainOf").asString();
        assertThat(task.get("sentence").asString()).isEqualTo(sentences.get(owner));
        drawers.put(owner, player.getKey());
      }
      for (BrowserConnection player : players.values()) {
        player.actInRound("DRAW", STROKE, 1);
        player.actInRound("DRAW", "done", 1);
      }
      for (BrowserConnection player : players.values()) {
        JsonNode task = contentIn(player.nextViewWhere(passIs(2))).get("task");
        assertThat(task.get("strokes").get(0).asString()).isEqualTo(STROKE);
        assertThat(task.get("sentence").isNull()).isTrue();
      }
      screen.nextViewWhere(passIs(2));

      for (String owner : sentences.keySet()) {
        for (var player : players.entrySet()) {
          boolean mayKnow = List.of(owner, drawers.get(owner)).contains(player.getKey());
          assertThat(
                  player.getValue().everythingReceived().toString().contains(sentences.get(owner)))
              .as("%s got the sentence of %s", player.getKey(), owner)
              .isEqualTo(mayKnow);
        }
        assertThat(screen.everythingReceived().toString()).doesNotContain(sentences.get(owner));
      }
      assertThat(screen.everythingReceived().toString()).doesNotContain(STROKE);
    }
  }

  private static String fourSatDown(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dennis)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dennis.joinRoom(code, "Dennis", "BLUE");
    return code;
  }

  private static void playUntilTheChainsAreShown(Map<String, BrowserConnection> players)
      throws Exception {
    for (BrowserConnection player : players.values()) {
      player.nextViewWhere(phaseIs("CHOOSING"));
    }
    for (BrowserConnection player : players.values()) {
      player.actInRound("SUGGEST", null, 1);
    }
    for (int pass = 1; pass <= 3; pass++) {
      for (BrowserConnection player : players.values()) {
        player.nextViewWhere(passIs(pass));
      }
      int colour = 0;
      for (var player : players.entrySet()) {
        if (pass == 2) {
          player.getValue().actInRound("ANSWER", "Das sieht " + player.getKey(), pass);
        } else {
          String stroke = "%d:%d:0a0b0c0d".formatted(pass, colour++);
          player.getValue().actInRound("DRAW", stroke, pass);
          player.getValue().actInRound("DRAW", "done", pass);
        }
      }
    }
  }

  private static Predicate<JsonNode> stepsShown(int count) {
    return view -> contentIn(view).path("chain").path("steps").size() == count;
  }

  @Test
  void aChainAppearsStepByStepOnEveryDeviceAndTheTelevisionNeverGetsAStepBefore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      String code = fourSatDown(anna, ben, carla, dennis);
      screen.watchRoom(code);
      Map<String, BrowserConnection> players =
          Map.of("Anna", anna, "Ben", ben, "Carla", carla, "Dennis", dennis);
      anna.addPlaylistEntry("pictureWhispers");
      anna.startEveningPastTheCard();
      playUntilTheChainsAreShown(players);

      for (int shown = 1; shown <= 4; shown++) {
        String before = screen.everythingReceived().toString();
        JsonNode newest =
            contentIn(screen.nextViewWhere(stepsShown(shown)))
                .get("chain")
                .get("steps")
                .get(shown - 1);
        String content =
            newest.get("sentence").isNull()
                ? newest.get("strokes").get(0).asString()
                : newest.get("sentence").asString();
        assertThat(before).doesNotContain(content);
        for (BrowserConnection player : players.values()) {
          player.nextViewWhere(stepsShown(shown));
        }
        time.advanceBy(Duration.ofSeconds(4));
      }

      for (BrowserConnection player : players.values()) {
        player.nextViewWhere(phaseIs("VOTING"));
      }
      JsonNode steps = contentIn(screen.nextViewWhere(phaseIs("VOTING"))).get("chain").get("steps");
      assertThat(steps.findValuesAsString("player"))
          .containsExactlyInAnyOrder("Anna", "Ben", "Carla", "Dennis");
    }
  }

  @Test
  void theVotesStaySecretUntilAllAreInAndTheNextChainWaitsForTheRoomAdmin() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port);
        var screen = BrowserConnection.open(port)) {
      screen.watchRoom(fourSatDown(anna, ben, carla, dennis));
      Map<String, BrowserConnection> players =
          Map.of("Anna", anna, "Ben", ben, "Carla", carla, "Dennis", dennis);
      anna.send("{\"type\":\"setShowAdvance\",\"advance\":\"MANUAL\"}");
      anna.addPlaylistEntry("pictureWhispers");
      anna.startEveningPastTheCard();
      playUntilTheChainsAreShown(players);
      for (int shown = 1; shown <= 4; shown++) {
        screen.nextViewWhere(stepsShown(shown));
        time.advanceBy(Duration.ofSeconds(4));
      }

      int voted = 0;
      for (BrowserConnection player : players.values()) {
        JsonNode chain = contentIn(player.nextViewWhere(phaseIs("VOTING"))).get("chain");
        player.actInRound("SUGGEST", null, chain.get("ownStep").asInt() == 2 ? 3 : 2);
        if (++voted < 4) {
          int done = voted;
          JsonNode seen =
              contentIn(screen.nextViewWhere(view -> contentIn(view).path("done").size() == done));
          assertThat(seen.get("chain").get("steps").valueStream())
              .allMatch(step -> step.get("votes").isNull());
          assertThat(seen.get("chain").get("ownVote").isNull()).isTrue();
        }
      }
      for (BrowserConnection device : List.of(anna, ben, carla, dennis, screen)) {
        JsonNode steps =
            contentIn(device.nextViewWhere(phaseIs("RESULT"))).get("chain").get("steps");
        assertThat(steps.valueStream().map(step -> step.get("votes").asInt()))
            .containsExactly(0, 3, 1, 0);
      }

      time.advanceBy(Duration.ofSeconds(60));
      JsonNode held =
          screen.nextViewWhere(
              view -> view.path("match").path("pause").path("standings").asBoolean(false));
      assertThat(contentIn(held).get("chain").get("number").asInt()).isEqualTo(1);
      anna.resumeEvening();

      JsonNode next = contentIn(screen.nextViewWhere(stepsShown(1)));
      assertThat(next.get("chain").get("number").asInt()).isEqualTo(2);
    }
  }

  @Test
  void withoutATelevisionEveryPlayerSeesAllChainsAndVotesOnTheirOwnDevice() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port)) {
      fourSatDown(anna, ben, carla, dennis);
      Map<String, BrowserConnection> players =
          Map.of("Anna", anna, "Ben", ben, "Carla", carla, "Dennis", dennis);
      anna.send("{\"type\":\"setShowAdvance\",\"advance\":\"AUTOMATIC\"}");
      anna.addPlaylistEntry("pictureWhispers");
      anna.startEveningPastTheCard();
      playUntilTheChainsAreShown(players);

      for (int number = 1; number <= 4; number++) {
        for (int shown = 1; shown <= 4; shown++) {
          for (BrowserConnection player : players.values()) {
            player.nextViewWhere(chainIs(number).and(stepsShown(shown)));
          }
          time.advanceBy(Duration.ofSeconds(4));
        }
        for (BrowserConnection player : players.values()) {
          JsonNode chain =
              contentIn(player.nextViewWhere(chainIs(number).and(phaseIs("VOTING")))).get("chain");
          player.actInRound("SUGGEST", null, chain.get("ownStep").asInt() == 2 ? 3 : 2);
        }
        for (BrowserConnection player : players.values()) {
          JsonNode steps =
              contentIn(player.nextViewWhere(chainIs(number).and(phaseIs("RESULT"))))
                  .get("chain")
                  .get("steps");
          assertThat(steps.valueStream().map(step -> step.get("votes").asInt()))
              .containsExactly(0, 3, 1, 0);
        }
        time.advanceBy(Duration.ofSeconds(6));
      }
    }
  }

  private static Predicate<JsonNode> chainIs(int number) {
    return view -> contentIn(view).path("chain").path("number").asInt(0) == number;
  }

  private static Predicate<JsonNode> phaseIs(String phase) {
    return view -> phase.equals(contentIn(view).path("phase").asString(""));
  }

  private static Predicate<JsonNode> passIs(int number) {
    return view -> contentIn(view).path("passNumber").asInt(0) == number;
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.path("match").path("round").path("content");
  }

  @Test
  void aBotSitsOutAndDoesNotCountAsOneOfTheFourPlayers() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dennis = BrowserConnection.open(port)) {
      fourSatDown(anna, ben, carla, dennis);
      anna.addBot("HARD", "BLUE");
      anna.addPlaylistEntry("pictureWhispers");
      anna.startEveningPastTheCard();

      JsonNode content = contentIn(anna.nextViewWhere(phaseIs("CHOOSING")));

      assertThat(content.get("players").findValuesAsString("nickname"))
          .containsExactlyInAnyOrder("Anna", "Ben", "Carla", "Dennis");
      assertThat(content.get("passCount").asInt()).isEqualTo(3);
    }
  }

  @Test
  void withEverySentenceSwitchedOffTheChoiceOfGamesShowsItAsNotAvailableWithTheReason()
      throws Exception {
    jdbc.sql("UPDATE whisper_sentences SET enabled = FALSE").update();
    try (var anna = BrowserConnection.open(port)) {
      JsonNode view = anna.openRoomSeeingView("Anna");

      JsonNode game =
          view.get("roundTypes")
              .valueStream()
              .filter(roundType -> roundType.get("id").asString().equals("pictureWhispers"))
              .findFirst()
              .orElseThrow();
      assertThat(game.get("offered").asBoolean()).isFalse();
      assertThat(game.get("notOfferedReason").asString())
          .isEqualTo("Im Katalog ist kein Startsatz eingeschaltet.");
    } finally {
      jdbc.sql("UPDATE whisper_sentences SET enabled = TRUE").update();
    }
  }
}
