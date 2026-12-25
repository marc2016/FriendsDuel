package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.posterround.FakeTmdb;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class PosterRoundOfferedAcceptanceTest {

  private static final FakeTmdb TMDB = FakeTmdb.start();

  @DynamicPropertySource
  static void tmdbWithKey(DynamicPropertyRegistry properties) {
    properties.add("friendsduel.tmdb.api-key", () -> "test-key");
    properties.add("friendsduel.tmdb.api-url", TMDB::apiUrl);
    properties.add("friendsduel.tmdb.image-url", TMDB::imageUrl);
  }

  @AfterAll
  static void stopTmdb() {
    TMDB.close();
  }

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String DEFAULT_SETTINGS =
      """
      {"posterCount":5,"reveal":"TILES","secondsUntilSharp":30,"help":true,
       "helpAfterSeconds":20,"helpOptions":4,"movies":"POPULAR","decade":null,"genre":null,
       "source":"OWN"}
      """;

  @LocalServerPort private int port;

  @Test
  void withATmdbKeyTheRoomAdminCanAddMoviePostersToThePlaylist() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("posterRound");

      JsonNode reply = anna.nextMessage();
      assertThat(reply.get("type").asString()).isEqualTo("roomView");
      assertThat(reply.get("playlist").findValuesAsString("roundType"))
          .containsExactly("posterRound");
    }
  }

  @Test
  void
      aNewEntryPlaysFiveOfOurOwnPostersSquareBySquareSharpAfterThirtySecondsWithFourTitlesAsHelpAfterTwenty()
          throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.addPlaylistEntry("posterRound");

      assertThat(anna.nextView().get("playlist").get(0).get("settings"))
          .isEqualTo(JSON.readTree(DEFAULT_SETTINGS));
    }
  }

  @Test
  void zeroPostersAreRejectedWithTheReasonAndTheEntryKeepsItsSettings() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.addPlaylistEntry("posterRound");
      anna.nextView();

      anna.setPlaylistEntrySettings(0, settingsWith("posterCount", 0));

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Eine Runde hat 1 bis 10 Plakate.");
      JsonNode entry = ben.joinRoom(code, "Ben", "BLUE").get("playlist").get(0);
      assertThat(entry.get("settings").get("posterCount").asInt()).isEqualTo(5);
    }
  }

  @Test
  void everyoneSeesTheChangedSettingsOfAnEntry() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();
      anna.addPlaylistEntry("posterRound");
      skipViews(1, anna, ben);
      String changed =
          """
          {"posterCount":3,"reveal":"TILES","secondsUntilSharp":45,"help":false,
           "helpAfterSeconds":20,"helpOptions":4,"movies":"GENRE","decade":null,"genre":"COMEDY",
           "source":"TMDB"}
          """;

      anna.setPlaylistEntrySettings(0, changed);

      for (JsonNode view : new JsonNode[] {anna.nextView(), ben.nextView()}) {
        assertThat(view.get("playlist").get(0).get("settings")).isEqualTo(JSON.readTree(changed));
      }
    }
  }

  private static String settingsWith(String field, int value) {
    var settings = (ObjectNode) JSON.readTree(DEFAULT_SETTINGS);
    settings.put(field, value);
    return settings.toString();
  }
}
