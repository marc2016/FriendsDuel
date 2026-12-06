package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.Account;
import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.stats.EveningPlayer;
import de.friendsduel.stats.EveningStore;
import de.friendsduel.stats.FinishedEvening;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.annotation.DirtiesContext.ClassMode;
import tools.jackson.databind.JsonNode;

// Every scenario starts without accounts and evenings, so that each can use the names it names.
@DirtiesContext(classMode = ClassMode.AFTER_EACH_TEST_METHOD)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class PlayerStatsAcceptanceTest {

  private static final Instant FIFTH_OF_DECEMBER = Instant.parse("2026-12-05T21:30:00Z");

  @LocalServerPort private int port;
  @Autowired private AccountStore accounts;
  @Autowired private EveningStore evenings;
  @Autowired private JdbcClient jdbc;

  @Test
  void aPlayerWithFourEveningsTwoWonOneDrawnAndOneLostSeesFourPlayedTwoWonAndAWinRateOf50()
      throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      playedAsRed("marc_l", Team.RED);
      playedAsRed("marc_l", Team.RED);
      playedAsRed("marc_l", null);
      playedAsRed("marc_l", Team.BLUE);

      JsonNode profile = marc.showProfile();

      assertThat(profile.get("played").asInt()).isEqualTo(4);
      assertThat(profile.get("won").asInt()).isEqualTo(2);
      assertThat(profile.get("winRate").asInt()).isEqualTo(50);
    }
  }

  @Test
  void aPlayerWhoWonOneOfThreeEveningsSeesAWinRateOf33() throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      playedAsRed("marc_l", Team.RED);
      playedAsRed("marc_l", Team.BLUE);
      playedAsRed("marc_l", Team.BLUE);

      JsonNode profile = marc.showProfile();

      assertThat(profile.get("winRate").asInt()).isEqualTo(33);
    }
  }

  @Test
  void aPlayerWithoutACountedEveningSeesNoneIsPlayedOrWonAndNoWinRate() throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");

      JsonNode profile = marc.showProfile();

      assertThat(profile.get("played").asInt()).isZero();
      assertThat(profile.get("won").asInt()).isZero();
      assertThat(profile.get("winRate").isNull()).isTrue();
    }
  }

  @Test
  void theHistoryShowsAnEveningWonInRedWithAnnaAgainstTheGuestsBenAndClaraWithItsDateAndScore()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      anna.register("anna", "geheim12");
      evenings.add(
          new FinishedEvening(
              UUID.randomUUID(),
              "ABCDE",
              FIFTH_OF_DECEMBER,
              Map.of(Team.RED, 120, Team.BLUE, 90),
              Team.RED,
              List.of(
                  new EveningPlayer(new Nickname("Marc"), Team.RED, accountOf("marc_l")),
                  new EveningPlayer(new Nickname("Ben"), Team.BLUE, null),
                  new EveningPlayer(new Nickname("Anna"), Team.RED, accountOf("anna")),
                  new EveningPlayer(new Nickname("Clara"), Team.BLUE, null))));

      JsonNode entry = marc.showProfile().get("history").get(0);

      assertThat(entry.get("finishedAt").asLong()).isEqualTo(FIFTH_OF_DECEMBER.toEpochMilli());
      assertThat(entry.get("ownTeam").asString()).isEqualTo("RED");
      assertThat(entry.get("outcome").asString()).isEqualTo("WON");
      assertThat(entry.at("/teams/0/team").asString()).isEqualTo("RED");
      assertThat(entry.at("/teams/0/name").asString()).isEqualTo("Rot");
      assertThat(entry.at("/teams/0/score").asInt()).isEqualTo(120);
      assertThat(nicknamesIn(entry.at("/teams/0/nicknames"))).containsExactly("Marc", "Anna");
      assertThat(entry.at("/teams/1/team").asString()).isEqualTo("BLUE");
      assertThat(entry.at("/teams/1/name").asString()).isEqualTo("Blau");
      assertThat(entry.at("/teams/1/score").asInt()).isEqualTo(90);
      assertThat(nicknamesIn(entry.at("/teams/1/nicknames"))).containsExactly("Ben", "Clara");
    }
  }

  @Test
  void theHistoryShowsTheEveningOfTheFifthOnTopAndTheOneOfTheFirstAtTheBottom() throws Exception {
    try (var marc = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      playedAsRed("marc_l", Team.RED, Instant.parse("2026-12-03T21:30:00Z"));
      playedAsRed("marc_l", Team.RED, Instant.parse("2026-12-05T21:30:00Z"));
      playedAsRed("marc_l", Team.RED, Instant.parse("2026-12-01T21:30:00Z"));

      JsonNode history = marc.showProfile().get("history");

      assertThat(history.valueStream().map(entry -> entry.get("finishedAt").asLong()))
          .containsExactly(
              Instant.parse("2026-12-05T21:30:00Z").toEpochMilli(),
              Instant.parse("2026-12-03T21:30:00Z").toEpochMilli(),
              Instant.parse("2026-12-01T21:30:00Z").toEpochMilli());
    }
  }

  @Test
  void annaWhoChangedHerSavedNicknameToAnniAfterwardsStandsAsAnnaInTheHistoryOfMarc()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      anna.register("anna", "geheim12");
      playedTogether("marc_l", "Marc", "anna", "Anna");

      anna.saveProfile("Anni", ProfileAcceptanceTest.CROWN);

      assertThat(nicknamesIn(marc.showProfile().at("/history/0/teams/0/nicknames")))
          .containsExactly("Marc", "Anna");
    }
  }

  @Test
  void annaWhoDeletedHerAccountAfterPlayingWithMarcStillStandsInHisHistoryAsAnna()
      throws Exception {
    try (var marc = BrowserConnection.open(port);
        var anna = BrowserConnection.open(port)) {
      marc.register("marc_l", "geheim12");
      anna.register("anna", "geheim12");
      playedTogether("marc_l", "Marc", "anna", "Anna");

      jdbc.sql("DELETE FROM accounts WHERE username = 'anna'").update();

      JsonNode history = marc.showProfile().get("history");
      assertThat(history).hasSize(1);
      assertThat(nicknamesIn(history.at("/0/teams/0/nicknames"))).containsExactly("Marc", "Anna");
    }
  }

  @Test
  void theLeaderboardShowsClaraWith6Of12FirstAnnaWith5Of8SecondAndBenWith5Of10Third()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var clara = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");
      ben.register("ben", "geheim12");
      clara.register("clara", "geheim12");
      playedEvenings("anna", 5, 8);
      playedEvenings("ben", 5, 10);
      playedEvenings("clara", 6, 12);

      JsonNode leaderboard = anna.showLeaderboard();

      assertThat(leaderboard.get("type").asString()).isEqualTo("leaderboardView");
      assertThat(
              leaderboard
                  .get("entries")
                  .valueStream()
                  .map(entry ->
                      entry.get("place").asInt()
                          + " "
                          + entry.get("nickname").asString()
                          + " "
                          + entry.get("won").asInt()
                          + "/"
                          + entry.get("played").asInt()
                          + " "
                          + entry.get("winRate").asInt()
                          + " %"))
          .containsExactly("1 clara 6/12 50 %", "2 anna 5/8 63 %", "3 ben 5/10 50 %");
    }
  }

  @Test
  void annaAndBenWithThreeOfSixEachShareTheFirstPlaceAndTheNextPlayerIsThird() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var clara = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");
      ben.register("ben", "geheim12");
      clara.register("clara", "geheim12");
      playedEvenings("anna", 3, 6);
      playedEvenings("ben", 3, 6);
      playedEvenings("clara", 2, 6);

      JsonNode leaderboard = clara.showLeaderboard();

      assertThat(placesIn(leaderboard)).containsExactly("1 anna", "1 ben", "3 clara");
    }
  }

  @Test
  void doraWhoRegisteredButHasNotPlayedAnEveningToTheResultIsNotOnTheLeaderboard()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var dora = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");
      dora.register("dora", "geheim12");
      playedEvenings("anna", 1, 1);

      JsonNode leaderboard = dora.showLeaderboard();

      assertThat(placesIn(leaderboard)).containsExactly("1 anna");
    }
  }

  @Test
  void benWhoStoodOnTheLeaderboardAndDeletedHisAccountIsNoLongerOnIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");
      ben.register("ben", "geheim12");
      playedEvenings("anna", 1, 2);
      playedEvenings("ben", 2, 2);

      jdbc.sql("DELETE FROM accounts WHERE username = 'ben'").update();

      assertThat(placesIn(anna.showLeaderboard())).containsExactly("1 anna");
    }
  }

  @Test
  void aVisitorWhoIsNotSignedInIsShownNoLeaderboard() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      anna.register("anna", "geheim12");
      playedEvenings("anna", 1, 1);

      JsonNode reply = visitor.showLeaderboard();

      assertThat(reply.get("type").asString()).isEqualTo("rejected");
      assertThat(reply.get("message").asString()).isEqualTo("Dafür musst du angemeldet sein.");
    }
  }

  private static List<String> placesIn(JsonNode leaderboard) {
    return leaderboard
        .get("entries")
        .valueStream()
        .map(entry -> entry.get("place").asInt() + " " + entry.get("nickname").asString())
        .toList();
  }

  private void playedEvenings(String username, int won, int played) {
    for (int evening = 0; evening < played; evening++) {
      playedAsRed(username, evening < won ? Team.RED : Team.BLUE);
    }
  }

  private void playedTogether(
      String username, String nickname, String otherUsername, String other) {
    evenings.add(
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            FIFTH_OF_DECEMBER,
            Map.of(Team.RED, 120, Team.BLUE, 90),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname(nickname), Team.RED, accountOf(username)),
                new EveningPlayer(new Nickname(other), Team.RED, accountOf(otherUsername)))));
  }

  private static List<String> nicknamesIn(JsonNode nicknames) {
    return nicknames.valueStream().map(JsonNode::asString).toList();
  }

  private UUID accountOf(String username) {
    return accounts.withUsername(username).orElseThrow().id();
  }

  private void playedAsRed(String username, @Nullable Team winner) {
    playedAsRed(username, winner, FIFTH_OF_DECEMBER);
  }

  private void playedAsRed(String username, @Nullable Team winner, Instant finishedAt) {
    Account account = accounts.withUsername(username).orElseThrow();
    evenings.add(
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            finishedAt,
            Map.of(Team.RED, 10, Team.BLUE, 10),
            winner,
            List.of(new EveningPlayer(account.nickname(), Team.RED, account.id()))));
  }
}
