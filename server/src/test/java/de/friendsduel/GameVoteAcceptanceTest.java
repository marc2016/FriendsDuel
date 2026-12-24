package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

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

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = {"friendsduel.test-round.enabled=true", "friendsduel.intro.enabled=false"})
class GameVoteAcceptanceTest {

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
  void withAnEmptyPlaylistThePlayersVoteAndTheWinnerIsPlayed() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);
      letThePlayersVote(anna);
      anna.send("{\"type\":\"setShowAdvance\",\"advance\":\"MANUAL\"}");
      anna.startEvening();

      JsonNode opened = tv.nextViewIn("VOTE");
      assertThat(opened.get("vote").get("votesPerPlayer").asInt()).isEqualTo(1);
      assertThat(opened.get("vote").get("candidates").findValuesAsString("roundType"))
          .isEqualTo(RoomViews.offeredRoundTypesIn(opened));
      ben.nextViewIn("VOTE");

      castVotes(ben, "testRound", true);
      JsonNode seenByBen = ben.nextViewWhere(view -> !view.get("vote").get("own").isEmpty());
      assertThat(seenByBen.get("vote").get("own").get(0).asString()).isEqualTo("testRound");
      JsonNode seenByTheTv = tv.nextViewWhere(view -> !view.get("vote").get("done").isEmpty());
      assertThat(seenByTheTv.get("vote").get("own")).isEmpty();
      assertThat(votesFor("testRound", seenByTheTv)).isEqualTo(1);

      castVotes(anna, "testRound", true);
      JsonNode closed = tv.nextViewWhere(view -> view.get("vote").get("closed").asBoolean());
      assertThat(closed.get("vote").get("winners").valueStream().map(JsonNode::asString))
          .containsExactly("testRound");
      assertThat(closed.get("vote").get("startsAt").isNull()).isTrue();

      anna.startEvening();
      JsonNode evening = tv.nextViewIn("ROUND_BREAK");
      assertThat(evening.get("vote").isNull()).isTrue();
      assertThat(evening.get("playlist").findValuesAsString("roundType"))
          .containsExactly("testRound");
    }
  }

  @Test
  void withASurpriseTheCountStaysSecretAndOnlyTheRoomAdminSeesTheWinners() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      letThePlayersVote(anna);
      anna.send("{\"type\":\"setEveningPreview\",\"preview\":\"SURPRISE\"}");
      anna.send("{\"type\":\"setShowAdvance\",\"advance\":\"AUTOMATIC\"}");
      anna.startEvening();
      ben.nextViewIn("VOTE");
      castVotes(ben, "testRound", true);
      anna.nextViewWhere(view ->
          view.get("phase").asString().equals("VOTE") && !view.get("vote").get("done").isEmpty());
      anna.send("{\"type\":\"closeVote\"}");

      JsonNode seenByBen =
          ben.nextViewWhere(view ->
              view.get("phase").asString().equals("VOTE")
                  && view.get("vote").get("closed").asBoolean());
      assertThat(seenByBen.get("vote").get("winners").isNull()).isTrue();
      assertThat(seenByBen.get("vote").get("candidates").get(0).get("votes").isNull()).isTrue();
      JsonNode seenByAnna =
          anna.nextViewWhere(view ->
              view.get("phase").asString().equals("VOTE")
                  && view.get("vote").get("closed").asBoolean());
      assertThat(seenByAnna.get("vote").get("winners").get(0).asString()).isEqualTo("testRound");

      time.advanceBy(Duration.ofSeconds(7));
      ben.nextViewIn("ROUND_BREAK");
    }
  }

  @Test
  void onceTheTimeIsUpTheVoteCloses() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      letThePlayersVote(anna);
      anna.startEvening();
      ben.nextViewIn("VOTE");

      time.advanceBy(Duration.ofSeconds(60));

      JsonNode closed = ben.nextView();
      assertThat(closed.get("vote").get("closed").asBoolean()).isTrue();
      assertThat(closed.get("vote").get("winners")).hasSize(1);
    }
  }

  @Test
  void aPlayerCannotEndTheVoteAndTheRoomAdminCancelsIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      letThePlayersVote(anna);
      anna.startEvening();
      ben.nextViewIn("VOTE");

      ben.send("{\"type\":\"closeVote\"}");
      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");

      anna.send("{\"type\":\"cancelVote\"}");
      ben.nextViewIn("LOBBY");
    }
  }

  private static void letThePlayersVote(BrowserConnection admin) throws Exception {
    admin.send(
        """
        {"type":"setGameChoice","choice":{"chooser":"PLAYERS","method":"MAJORITY",\
        "games":1,"votes":3,"seconds":60}}
        """);
  }

  private static void castVotes(BrowserConnection player, String game, boolean done)
      throws Exception {
    player.send(
        """
        {"type":"castVotes","games":["%s"],"done":%s}
        """
            .formatted(game, done));
  }

  private static int votesFor(String game, JsonNode view) {
    return view.get("vote")
        .get("candidates")
        .valueStream()
        .filter(candidate -> candidate.get("roundType").asString().equals(game))
        .findFirst()
        .orElseThrow()
        .get("votes")
        .asInt();
  }
}
