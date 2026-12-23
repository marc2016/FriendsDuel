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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.MissingNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class WordRoundEveningAcceptanceTest {

  private static final Duration FORTY_SECONDS = Duration.ofSeconds(40);
  private static final String ONE_TURN =
      """
      {"turns":1,"categories":3,"pack":null,"packName":null,"secondsToWrite":90,"secondsToCheck":40}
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

  @Test
  void annasFieldWhileTheRoomAdminHasPausedWithFortySecondsLeftIsRejectedAndFortySecondsRemain()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      String letter =
          startStadtLandFlussOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
      time.advanceBy(Duration.ofSeconds(90).minus(FORTY_SECONDS));

      anna.pauseEvening();
      viewWhere(anna, view -> !view.get("match").get("pause").isNull());
      anna.actInRound("SUGGEST", letter + "qqq", 0);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofMinutes(5));
      anna.resumeEvening();

      JsonNode resumed = viewWhere(anna, view -> view.get("match").get("pause").isNull());
      assertThat(remainingTimeIn(resumed)).isEqualTo(FORTY_SECONDS);
      assertThat(contentIn(resumed).get("ownSheet").valueStream().map(JsonNode::asString))
          .containsOnly("");
    }
  }

  @Test
  void whenTheRoomAdminRemovesDirkWhileCheckingHisFieldsAndTheVoteOnThemEndAndCarlaCountsAlone()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      String letter =
          startStadtLandFlussOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
      anna.actInRound("SUGGEST", letter + "aaa", 0);
      ben.actInRound("SUGGEST", letter + "aaa", 0);
      carla.actInRound("SUGGEST", letter + "ooo", 0);
      dirk.actInRound("SUGGEST", letter + "ooo", 0);
      dirk.actInRound("SUGGEST", letter + "qqq", 2);
      viewWhere(anna, view -> filledFieldsIn(view) == 5);
      time.advanceBy(Duration.ofSeconds(90));
      JsonNode checking =
          contentIn(
              viewWhere(ben, view -> contentIn(view).get("phase").asString().equals("checking")));
      ben.actInRound("SUGGEST", "nein", fieldOf(checking, 2, "Dirk").get("number").asInt());
      viewWhere(
          anna,
          view ->
              fieldOf(contentIn(view), 2, "Dirk").path("status").asString().equals("CHALLENGED"));

      anna.removePlayer("Dirk");

      JsonNode afterwards =
          contentIn(
              viewWhere(
                  anna,
                  view -> !RoomViews.nicknamesIn(RoomViews.teamOf(view, "BLUE")).contains("Dirk")));
      assertThat(afterwards.get("table").findValuesAsString("nickname")).doesNotContain("Dirk");
      assertThat(fieldOf(afterwards, 0, "Carla").get("points").asInt()).isEqualTo(10);
      assertThat(afterwards.get("turnPoints").get("BLUE").asInt()).isEqualTo(10);
      assertThat(afterwards.get("turnPoints").get("RED").asInt()).isEqualTo(5);
    }
  }

  private static int filledFieldsIn(JsonNode view) {
    return contentIn(view)
        .get("players")
        .valueStream()
        .mapToInt(player -> player.get("filled").asInt())
        .sum();
  }

  private static JsonNode fieldOf(JsonNode content, int category, String nickname) {
    return content
        .get("table")
        .get(category)
        .get("cells")
        .valueStream()
        .filter(cell -> cell.get("nickname").asString().equals(nickname))
        .findFirst()
        .orElse(MissingNode.getInstance());
  }

  @Test
  void whenEveryoneButDirkIsDoneWithoutOpenVoteRemovingDirkEndsCheckingAtOnce() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port)) {
      startStadtLandFlussOfAnnaAndBenInRedAndCarlaAndDirkInBlue(anna, ben, carla, dirk);
      time.advanceBy(Duration.ofSeconds(90));
      viewWhere(anna, view -> contentIn(view).get("phase").asString().equals("checking"));
      anna.actInRound("SUGGEST", "fertig", null);
      ben.actInRound("SUGGEST", "fertig", null);
      carla.actInRound("SUGGEST", "fertig", null);
      viewWhere(anna, view -> contentIn(view).get("done").size() == 3);

      anna.removePlayer("Dirk");

      JsonNode afterwards =
          viewWhere(
              anna,
              view -> !RoomViews.nicknamesIn(RoomViews.teamOf(view, "BLUE")).contains("Dirk"));
      assertThat(contentIn(afterwards).get("phase").asString()).isEqualTo("showing");
    }
  }

  @Test
  void fritzJoiningRedDuringTheRoundMayNotWriteAndDoesNotCountButPlaysInTheNextRound()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      anna.addPlaylistEntry("wordRound", ONE_TURN);
      anna.addPlaylistEntry("wordRound", ONE_TURN);
      anna.startEveningPastTheCard();
      String letter = contentIn(anna.nextViewOfARound()).get("letter").asString();

      fritz.joinRoom(code, "Fritz", "RED");
      fritz.actInRound("SUGGEST", letter + "qqq", 0);
      assertThat(fritz.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");
      anna.actInRound("SUGGEST", letter + "qqq", 0);
      viewWhere(anna, view -> filledFieldsIn(view) == 1);
      time.advanceBy(Duration.ofSeconds(90));
      viewWhere(anna, view -> contentIn(view).get("phase").asString().equals("checking"));
      time.advanceBy(Duration.ofSeconds(40));
      JsonNode showing =
          contentIn(
              viewWhere(anna, view -> contentIn(view).get("phase").asString().equals("showing")));
      assertThat(showing.get("players").findValuesAsString("nickname")).doesNotContain("Fritz");
      assertThat(showing.get("turnPoints").get("RED").asInt()).isEqualTo(10);
      time.advanceBy(Duration.ofSeconds(8));
      viewWhere(anna, view -> view.get("phase").asString().equals("ROUND_BREAK"));

      anna.startNextRound();
      String nextLetter =
          contentIn(
                  viewWhere(
                      fritz, view -> view.get("match").get("round").get("number").asInt() == 2))
              .get("letter")
              .asString();
      fritz.actInRound("SUGGEST", nextLetter + "qqq", 0);

      JsonNode afterFritzWrote = contentIn(viewWhere(anna, view -> filledFieldsIn(view) == 1));
      assertThat(afterFritzWrote.get("players").findValuesAsString("nickname")).contains("Fritz");
    }
  }

  private String startStadtLandFlussOfAnnaAndBenInRedAndCarlaAndDirkInBlue(
      BrowserConnection anna,
      BrowserConnection ben,
      BrowserConnection carla,
      BrowserConnection dirk)
      throws Exception {
    String code = anna.openRoom("Anna");
    ben.joinRoom(code, "Ben", "RED");
    carla.joinRoom(code, "Carla", "BLUE");
    dirk.joinRoom(code, "Dirk", "BLUE");
    anna.addPlaylistEntry("wordRound", ONE_TURN);
    anna.startEveningPastTheCard();
    for (var device : new BrowserConnection[] {ben, carla, dirk}) {
      device.nextMessageOfType("roundStarted");
    }
    return contentIn(anna.nextViewOfARound()).get("letter").asString();
  }

  private static Duration remainingTimeIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong() - view.get("serverTime").asLong());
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
