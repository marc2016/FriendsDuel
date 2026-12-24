package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class SameWavelengthAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"turnsPerTeam":3,"secondsForHint":45,"secondsToAdjust":45,"pack":null,"packName":null}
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

  @Test
  void theRoomAdminAddsTheGameWithTheDefaultSettings() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("sameWavelength");

      JsonNode entry = anna.nextView().get("playlist").get(0);
      assertThat(entry.get("settings")).isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void onlyTheGiverIsSentTheTargetUntilItIsRevealed() throws Exception {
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
      anna.addPlaylistEntry("sameWavelength");
      anna.startEveningPastTheCard();

      Map<String, BrowserConnection> byRole = new HashMap<>();
      List<BrowserConnection> opponents = new ArrayList<>();
      int target = -1;
      for (BrowserConnection device : List.of(anna, ben, carla, dirk)) {
        JsonNode content = contentIn(viewWhere(device, phaseIs("HINTING")));
        String role = content.get("role").asString();
        byRole.put(role, device);
        if (role.equals("OPPONENT")) {
          opponents.add(device);
        }
        if (role.equals("GIVER")) {
          target = content.get("target").asInt();
        } else {
          assertThat(content.get("target").isNull()).isTrue();
        }
      }
      assertThat(target).isBetween(5, 95);
      BrowserConnection giver = byRole.get("GIVER");
      BrowserConnection guesser = byRole.get("GUESSER");
      List<BrowserConnection> others =
          List.of(guesser, opponents.getFirst(), opponents.getLast(), screen);

      giver.actInRound("SUGGEST", "Tante Ernas Hutsammlung", null);
      for (BrowserConnection device : others) {
        JsonNode content = contentIn(viewWhere(device, phaseIs("ADJUSTING")));
        assertThat(content.get("target").isNull()).isTrue();
        assertThat(content.get("hint").asString()).isEqualTo("Tante Ernas Hutsammlung");
      }
      guesser.actInRound("SUGGEST", null, target);
      JsonNode moved = screen.nextMessageOfType("roundEffect").get("effect");
      while (!moved.get("type").asString().equals("pointerMoved")) {
        moved = screen.nextMessageOfType("roundEffect").get("effect");
      }
      assertThat(moved.get("position").asInt()).isEqualTo(target);
      assertThat(moved.has("target")).isFalse();
      guesser.actInRound("SUGGEST", "lock", target);
      for (BrowserConnection device : others) {
        assertThat(contentIn(viewWhere(device, phaseIs("LAST_CALL"))).get("target").isNull())
            .isTrue();
      }
      opponents.getFirst().actInRound("SUGGEST", "left", null);
      JsonNode tipped = viewWhere(screen, view -> contentIn(view).get("tipped").size() == 1);
      assertThat(contentIn(tipped).get("tips").isEmpty()).isTrue();
      opponents.getLast().actInRound("SUGGEST", "right", null);

      for (BrowserConnection device : others) {
        JsonNode content = contentIn(viewWhere(device, phaseIs("REVEALED")));
        assertThat(content.get("target").asInt()).isEqualTo(target);
        assertThat(content.get("tips").size()).isEqualTo(2);
        assertThat(content.get("result").get("points").asInt()).isEqualTo(4);
        assertThat(content.get("result").get("sidePoints").asInt()).isZero();
      }
    }
  }

  private static Predicate<JsonNode> phaseIs(String phase) {
    return view -> {
      JsonNode round = view.get("match") == null ? null : view.get("match").get("round");
      return round != null
          && !round.isNull()
          && round.get("content") != null
          && phase.equals(round.get("content").get("phase").asString());
    };
  }

  private static JsonNode contentIn(JsonNode view) {
    return view.get("match").get("round").get("content");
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
