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
import tools.jackson.databind.json.JsonMapper;

/** Tower defense in a room: Anna and Ben play for Red, Carla and Dirk for Blue. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class TowerDefenseAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String ONE_MINUTE =
      """
      {"seconds":60,"fieldMode":"team","points":20}
      """;
  private static final Duration SECOND = Duration.ofSeconds(1);

  /** Column 7, row 3 of a team field with 15 columns, next to the gate. */
  private static final int CANNON_PLACE = 2 * 15 + 6;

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
  void theRoomAdminAddsTowerDefenseWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      JsonNode lobby = anna.openRoomSeeingView("Anna");
      assertThat(RoomViews.offeredRoundTypesIn(lobby)).contains("towerDefense");

      anna.addPlaylistEntry("towerDefense");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("settings"))
          .isEqualTo(JSON.readTree("{\"seconds\":180,\"fieldMode\":\"team\",\"points\":20}"));

      anna.setPlaylistEntrySettings(0, "{\"seconds\":59,\"fieldMode\":\"team\",\"points\":20}");
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.");
    }
  }

  @Test
  void fourPlayersBuildSendPauseAndScore() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var carla = BrowserConnection.open(port);
        var dirk = BrowserConnection.open(port);
        var fritz = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "RED");
      carla.joinRoom(code, "Carla", "BLUE");
      dirk.joinRoom(code, "Dirk", "BLUE");
      anna.addPlaylistEntry("towerDefense", ONE_MINUTE);
      anna.startEveningPastTheCard();
      for (var device : new BrowserConnection[] {anna, ben, carla, dirk}) {
        device.nextMessageOfType("roundStarted");
      }

      ben.actInRound("SUGGEST", "cannon", CANNON_PLACE);
      JsonNode built = viewWhere(anna, view -> !redField(view).get("buildings").isEmpty());
      assertThat(redField(built).get("coins").asInt()).isEqualTo(50);
      assertThat(RoomViews.contentOfRoundIn(built).get("me").asString()).isEqualTo("Anna");

      carla.actInRound("SUGGEST", "monster", null);
      viewWhere(carla, view -> redField(view).get("waiting").asInt() == 1);
      time.advanceBy(SECOND);
      JsonNode ticked = viewWhere(anna, view -> !redField(view).get("monsters").isEmpty());
      assertThat(redField(ticked).get("monsters").get(0).get("health").asInt()).isEqualTo(30);
      assertThat(redField(ticked).get("coins").asInt()).isEqualTo(54);

      anna.pauseEvening();
      viewWhere(carla, view -> !view.get("match").get("pause").isNull());
      carla.actInRound("SUGGEST", "barrier", 5 * 15 + 2);
      assertThat(carla.nextRejection().get("message").asString())
          .isEqualTo("Das Spiel ist angehalten.");
      time.advanceBy(Duration.ofSeconds(30));
      anna.resumeEvening();
      viewWhere(anna, view -> view.get("match").get("pause").isNull());

      fritz.joinRoom(code, "Fritz", "RED");
      fritz.actInRound("SUGGEST", "barrier", 5 * 15 + 2);
      assertThat(fritz.nextRejection().get("message").asString())
          .isEqualTo("Das ist gerade nicht erlaubt.");

      for (int second = 1; second < 60; second++) {
        time.advanceBy(SECOND);
      }
      JsonNode whistle =
          viewWhere(
              anna,
              view ->
                  "finalWhistle".equals(RoomViews.contentOfRoundIn(view).path("phase").asString()));
      assertThat(RoomViews.contentOfRoundIn(whistle).get("winners").size()).isEqualTo(2);
      time.advanceBy(Duration.ofSeconds(8));

      JsonNode result = anna.nextViewIn("RESULT");
      assertThat(RoomViews.pointsOf(result, "RED")).isEqualTo(20);
      assertThat(RoomViews.pointsOf(result, "BLUE")).isEqualTo(20);
    }
  }

  private static JsonNode redField(JsonNode view) {
    return RoomViews.contentOfRoundIn(view).path("fields").path(0);
  }

  private static JsonNode viewWhere(BrowserConnection device, Predicate<JsonNode> wanted)
      throws Exception {
    JsonNode view = device.nextView();
    while (!wanted.test(view)) {
      view = device.nextView();
    }
    return view;
  }
}
