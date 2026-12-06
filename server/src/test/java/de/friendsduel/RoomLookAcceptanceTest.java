package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.test-round.enabled=true")
class RoomLookAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void theRoomAdminChoosesComicPopAndTheTvAndAllThreePhonesShowIt() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "RED");
      assertThat(tv.watchRoom(code).get("look").asString()).isEqualTo("primetime");
      skipViews(2, anna);
      skipViews(1, ben);

      anna.setRoomLook("comic-pop");

      for (var device : new BrowserConnection[] {anna, ben, cleo, tv}) {
        assertThat(device.nextView().get("look").asString()).isEqualTo("comic-pop");
      }
    }
  }

  @Test
  void aPlayerWithoutTheRoleRoomAdminIsRejectedAndNoDeviceChangesItsLook() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);
      anna.nextView();

      ben.setRoomLook("comic-pop");

      assertThat(ben.nextRejection().get("message").asString())
          .isEqualTo("Das darf nur der Raum-Admin.");
      anna.expectNoFurtherMessage();
      tv.expectNoFurtherMessage();
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("look").asString()).isEqualTo("primetime");
    }
  }

  @Test
  void aLookThatDoesNotExistIsRejectedAndPrimetimeStays() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.nextView();

      anna.setRoomLook("retro");

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Diese Nachricht verstehe ich nicht.");
      ben.expectNoFurtherMessage();
      assertThat(cleo.joinRoom(code, "Cleo", "RED").get("look").asString()).isEqualTo("primetime");
    }
  }

  @Test
  void theRoomAdminChangesTheLookDuringARoundWhichRunsOnWithTheSameScoresTimeAndTurn()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.addTestRound(10);
      anna.startEvening();
      JsonNode before = ben.nextViewOfARound();
      anna.skipEverythingSoFar();

      anna.setRoomLook("comic-pop");

      JsonNode after = ben.nextView();
      assertThat(after.get("look").asString()).isEqualTo("comic-pop");
      assertThat(after.get("phase").asString()).isEqualTo("ROUND");
      assertThat(after.get("match")).isEqualTo(before.get("match"));
      ben.expectNoFurtherMessage();
    }
  }

  @Test
  void aPlayerJoiningARoomInComicPopSeesComicPopRightAway() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.setRoomLook("comic-pop");
      anna.nextView();

      JsonNode view = ben.joinRoom(code, "Ben", "BLUE");

      assertThat(view.get("look").asString()).isEqualTo("comic-pop");
    }
  }

  @Test
  void aPhoneThatLostItsConnectionInPrimetimeReturnsToComicPopChosenMeanwhile() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      assertThat(ben.joinRoom(code, "Ben", "BLUE").get("look").asString()).isEqualTo("primetime");
      anna.nextView();
      ben.loseConnection();
      anna.nextView();
      anna.setRoomLook("comic-pop");
      anna.nextView();

      JsonNode view = benAgain.returnToSeat(ben.sessionKey());

      assertThat(view.get("look").asString()).isEqualTo("comic-pop");
    }
  }

  @Test
  void aScreenWatchingARoomInComicPopShowsComicPop() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.setRoomLook("comic-pop");
      anna.nextView();

      JsonNode view = tv.watchRoom(code);

      assertThat(view.get("look").asString()).isEqualTo("comic-pop");
    }
  }

  @Test
  void theJoinPageOfARoomInComicPopIsToldTheLookWhenItFindsTheRoom() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var visitor = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.setRoomLook("comic-pop");
      anna.nextView();

      JsonNode found = visitor.findRoom(code);

      assertThat(found.get("type").asString()).isEqualTo("roomFound");
      assertThat(found.get("look").asString()).isEqualTo("comic-pop");
    }
  }

  @Test
  void aNewRoomStartsInPrimetimeWhileAnotherRoomIsInComicPop() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var dora = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      anna.setRoomLook("comic-pop");
      anna.nextView();

      JsonNode view = dora.openRoomSeeingView("Dora");

      assertThat(view.get("look").asString()).isEqualTo("primetime");
    }
  }

  @Test
  void theRoomAdminChoosingComicPopAgainKeepsComicPop() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.setRoomLook("comic-pop");
      ben.nextView();

      anna.setRoomLook("comic-pop");

      assertThat(ben.nextView().get("look").asString()).isEqualTo("comic-pop");
    }
  }
}
