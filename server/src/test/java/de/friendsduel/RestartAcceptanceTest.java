package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static de.friendsduel.RestartableServers.portOf;
import static de.friendsduel.RestartableServers.startServerOn;
import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.playerIn;
import static de.friendsduel.RoomViews.pointsOf;
import static de.friendsduel.RoomViews.teamOf;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.posterround.FakeTmdb;
import java.time.Duration;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.context.ConfigurableApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class RestartAcceptanceTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String CROWN_IN_A_SWEATER =
      """
      {"build":"MEDIUM","skin":"GOLD","hair":"CROWN","hairColour":"GREY","top":"SWEATER",\
      "topColour":"PURPLE","extras":[]}\
      """;
  private static final Duration TEST_ROUND_TIME_LIMIT = Duration.ofSeconds(20);
  private static final Duration TWELVE_SECONDS = Duration.ofSeconds(12);
  private static final String SITE_ADMIN_SECRET = "Sesam öffne dich";

  private final TestDatabase database = TestDatabase.createFresh();

  @Test
  void afterARestartDuringTheEveningTheRoomGoesOnPausedWithItsPlayersTeamsPointsAndTimeLeft()
      throws Exception {
    String code;
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    var timeBeforeTheRestart = new ArtificialTime();
    ConfigurableApplicationContext server = startServer(timeBeforeTheRestart);
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      anna.addTestRound(10);
      skipViews(2, anna, ben);
      anna.startEvening();
      skipViews(1, anna, ben);
      anna.buzz();
      skipViews(1, anna, ben);
      anna.startNextRound();
      skipViews(1, anna, ben);
      timeBeforeTheRestart.advanceBy(TEST_ROUND_TIME_LIMIT.minus(TWELVE_SECONDS));
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofMinutes(5));
    try (var restarted = startServer(timeAfterTheRestart);
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      for (JsonNode view : new JsonNode[] {anna.nextView(), viewOfBen}) {
        assertThat(view.get("code").asString()).isEqualTo(code);
        assertThat(nicknamesIn(teamOf(view, "RED"))).containsExactly("Anna");
        assertThat(nicknamesIn(teamOf(view, "BLUE"))).containsExactly("Ben");
        assertThat(pointsOf(view, "RED")).isEqualTo(10);
        assertThat(pointsOf(view, "BLUE")).isZero();
        assertThat(view.get("phase").asString()).isEqualTo("ROUND");
        assertThat(view.get("match").get("round").get("number").asInt()).isEqualTo(2);
        assertThat(view.get("match").get("pause").isNull()).isFalse();
        assertThat(remainingTimeWhilePausedIn(view)).isEqualTo(TWELVE_SECONDS);
      }
    }
  }

  @Test
  void afterARestartEveryPlayerHasTheSameFigureAsBefore() throws Exception {
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoomWithAvatar(code, "Ben", "BLUE", CROWN_IN_A_SWEATER);
      anna.nextMessage();
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    try (var restarted = startServer(new ArtificialTime());
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted))) {
      anna.returnToSeat(sessionKeyOfAnna);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(playerIn(viewOfBen, "Ben").get("avatar"))
          .isEqualTo(JSON.readTree(CROWN_IN_A_SWEATER));
      assertThat(playerIn(viewOfBen, "Anna").get("avatar"))
          .isEqualTo(JSON.valueToTree(Avatar.fallbackFor(new Nickname("Anna"))));
    }
  }

  @Test
  void aRoomInComicPopIsStillInComicPopAfterARestart() throws Exception {
    String sessionKeyOfAnna;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server))) {
      anna.openRoom("Anna");
      anna.setRoomLook("comic-pop");
      anna.nextView();
      sessionKeyOfAnna = anna.sessionKey();

      server.close();
    }
    try (var restarted = startServer(new ArtificialTime());
        var anna = BrowserConnection.open(portOf(restarted))) {
      JsonNode view = anna.returnToSeat(sessionKeyOfAnna);

      assertThat(view.get("look").asString()).isEqualTo("comic-pop");
    }
  }

  @Test
  void afterARestartDuringTheEveningEveryoneSeesWhichTeamHasNotReturned() throws Exception {
    String sessionKeyOfAnna;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      skipViews(1, anna, ben);
      anna.startEvening();
      skipViews(1, anna, ben);
      sessionKeyOfAnna = anna.sessionKey();

      server.close();
    }
    try (var restarted = startServer(new ArtificialTime());
        var anna = BrowserConnection.open(portOf(restarted))) {
      JsonNode pause = anna.returnToSeat(sessionKeyOfAnna).get("match").get("pause");

      assertThat(pause.get("missingTeams").valueStream().map(JsonNode::asString))
          .containsExactly("BLUE");
      assertThat(pause.get("forMissingTeam").asBoolean()).isFalse();
    }
  }

  @Test
  void theRoleRoomAdminPassesToAReturnedPlayerWhenTheAdminDoesNotReturnWithinTwoMinutesOfARestart()
      throws Exception {
    String sessionKeyOfBen;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server))) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    try (var restarted = startServer(timeAfterTheRestart);
        var ben = BrowserConnection.open(portOf(restarted))) {
      ben.returnToSeat(sessionKeyOfBen);

      timeAfterTheRestart.advanceBy(Duration.ofMinutes(2));

      assertThat(adminsIn(ben.nextView())).containsExactly("Ben");
    }
  }

  @Test
  void aRoomNoPlayerReturnsToAfterARestartIsDeleted24HoursAfterTheStop() throws Exception {
    String code;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server))) {
      code = anna.openRoom("Anna");

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofHours(1));
    try (var restarted = startServer(timeAfterTheRestart);
        var visitor = BrowserConnection.open(portOf(restarted))) {
      timeAfterTheRestart.advanceBy(Duration.ofHours(23));

      assertThat(visitor.findRoom(code).get("type").asString()).isEqualTo("rejected");
    }
  }

  @Test
  void aRoomNoPlayerWasConnectedToFor24HoursWhileTheServerWasDownIsGoneAfterTheRestart()
      throws Exception {
    String code;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server))) {
      code = anna.openRoom("Anna");

      server.close();
    }
    var timeAfterTheRestart = new ArtificialTime();
    timeAfterTheRestart.advanceBy(Duration.ofHours(25));
    try (var restarted = startServer(timeAfterTheRestart);
        var visitor = BrowserConnection.open(portOf(restarted))) {
      assertThat(visitor.findRoom(code).get("type").asString()).isEqualTo("rejected");
    }
  }

  @Test
  void aRoomPlayingATestRoundSwitchedOffByTheSiteAdminIsBackAfterARestartWithPlayersAndPlaylist()
      throws Exception {
    String code;
    String sessionKeyOfAnna;
    String sessionKeyOfBen;
    ConfigurableApplicationContext server = startServer(new ArtificialTime());
    try (var anna = BrowserConnection.open(portOf(server));
        var ben = BrowserConnection.open(portOf(server));
        var siteAdmin = BrowserConnection.open(portOf(server))) {
      code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextMessage();
      anna.addTestRound(10);
      skipViews(1, anna, ben);
      anna.startEvening();
      skipViews(1, anna, ben);
      siteAdmin.signInAsSiteAdmin(SITE_ADMIN_SECRET);
      siteAdmin.switchTestRound(false);
      sessionKeyOfAnna = anna.sessionKey();
      sessionKeyOfBen = ben.sessionKey();

      server.close();
    }
    try (var restarted = startServer(new ArtificialTime());
        var anna = BrowserConnection.open(portOf(restarted));
        var ben = BrowserConnection.open(portOf(restarted));
        var visitor = BrowserConnection.open(portOf(restarted))) {
      assertThat(visitor.findRoom(code).get("type").asString()).isEqualTo("roomFound");
      anna.returnToSeat(sessionKeyOfAnna);
      JsonNode viewOfBen = ben.returnToSeat(sessionKeyOfBen);

      assertThat(viewOfBen.get("code").asString()).isEqualTo(code);
      assertThat(RoomViews.selfIn(viewOfBen)).isEqualTo("Ben");
      assertThat(RoomViews.selfIn(anna.nextView())).isEqualTo("Anna");
      assertThat(viewOfBen.get("playlist").findValuesAsString("roundType"))
          .containsExactly("testRound");
    }
  }

  @Test
  void aRoomPlayingMoviePostersIsBackUnderItsCodeWithItsPlaylistAfterARestartWithoutTmdbKey()
      throws Exception {
    String code;
    String sessionKeyOfAnna;
    try (var tmdb = FakeTmdb.start()) {
      ConfigurableApplicationContext server =
          startServer(
              new ArtificialTime(),
              "--friendsduel.tmdb.api-key=" + FakeTmdb.ACCEPTED_KEY,
              "--friendsduel.tmdb.api-url=" + tmdb.apiUrl(),
              "--friendsduel.tmdb.image-url=" + tmdb.imageUrl());
      try (var anna = BrowserConnection.open(portOf(server));
          var ben = BrowserConnection.open(portOf(server));
          var siteAdmin = BrowserConnection.open(portOf(server))) {
        code = anna.openRoom("Anna");
        ben.joinRoom(code, "Ben", "BLUE");
        anna.addPlaylistEntry("posterRound");
        siteAdmin.signInAsSiteAdmin(SITE_ADMIN_SECRET);
        siteAdmin.skipEverythingSoFar();
        siteAdmin.removeTmdbApiKey();
        anna.startEvening();
        anna.nextViewOfARound();
        sessionKeyOfAnna = anna.sessionKey();

        server.close();
      }
    }
    try (var restarted = startServer(new ArtificialTime());
        var anna = BrowserConnection.open(portOf(restarted));
        var visitor = BrowserConnection.open(portOf(restarted))) {
      assertThat(visitor.findRoom(code).get("type").asString()).isEqualTo("roomFound");
      JsonNode view = anna.returnToSeat(sessionKeyOfAnna);

      assertThat(view.get("code").asString()).isEqualTo(code);
      assertThat(view.get("playlist").findValuesAsString("roundType"))
          .containsExactly("posterRound");
    }
  }

  private ConfigurableApplicationContext startServer(ArtificialTime time, String... arguments) {
    return startServerOn(
        database,
        time,
        Stream.concat(
                Stream.of(
                    "--friendsduel.test-round.enabled=true",
                    "--friendsduel.site-admin.secret=" + SITE_ADMIN_SECRET),
                Stream.of(arguments))
            .toArray(String[]::new));
  }

  private static Duration remainingTimeWhilePausedIn(JsonNode view) {
    return Duration.ofMillis(
        view.get("match").get("round").get("deadline").asLong()
            - view.get("match").get("pause").get("since").asLong());
  }
}
