package de.friendsduel;

import static de.friendsduel.RoomViews.adminsIn;
import static de.friendsduel.RoomViews.nicknamesIn;
import static de.friendsduel.RoomViews.selfIn;
import static de.friendsduel.RoomViews.teamOf;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import de.friendsduel.room.Player;
import de.friendsduel.room.RoomRegistry;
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

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomAdminHandoverAcceptanceTest {

  private static final Duration TWO_MINUTES = Duration.ofMinutes(2);

  @LocalServerPort private int port;
  @Autowired private ArtificialTime time;
  @Autowired private RoomRegistry rooms;

  @TestConfiguration
  static class WithArtificialTime {

    @Bean
    @Primary
    ArtificialTime artificialTime() {
      return new ArtificialTime();
    }
  }

  @Test
  void roomAdminAwayForTwoMinutesHandsTheRoleToTheConnectedPlayerLongestInTheRoomForEveryone()
      throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      cleo.joinRoom(code, "Cleo", "RED");
      ben.nextMessage();
      anna.loseConnection();
      ben.nextMessage();
      cleo.nextMessage();

      time.advanceBy(TWO_MINUTES);

      assertThat(adminsIn(ben.nextMessage())).containsExactly("Ben");
      assertThat(adminsIn(cleo.nextMessage())).containsExactly("Ben");
    }
  }

  @Test
  void roomAdminWhoReturnsWithinTwoMinutesKeepsTheRole() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var annaAgain = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.loseConnection();
      ben.nextMessage();
      time.advanceBy(TWO_MINUTES);
      annaAgain.returnToSeat(anna.sessionKey());
      ben.loseConnection();
      annaAgain.nextMessage();

      time.advanceBy(Duration.ofSeconds(90));
      benAgain.returnToSeat(ben.sessionKey());
      time.advanceBy(Duration.ofSeconds(90));

      assertThat(adminsIn(cleo.joinRoom(code, "Cleo", "RED"))).containsExactly("Ben");
    }
  }

  @Test
  void whenNobodyElseIsConnectedThePlayerWhoConnectsNextGetsTheRole() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var benAgain = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      ben.loseConnection();
      anna.nextMessage();
      anna.loseConnection();
      letNobodyBeConnectedForMoreThanTwoMinutes(code);

      JsonNode viewOfBen = benAgain.returnToSeat(ben.sessionKey());

      assertThat(adminsIn(viewOfBen)).containsExactly("Ben");
    }
  }

  @Test
  void whenNobodyElseIsConnectedThePlayerWhoJoinsNextGetsTheRole() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var cleo = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      ben.loseConnection();
      anna.loseConnection();
      letNobodyBeConnectedForMoreThanTwoMinutes(code);

      JsonNode viewOfCleo = cleo.joinRoom(code, "Cleo", "RED");

      assertThat(adminsIn(viewOfCleo)).containsExactly("Cleo");
    }
  }

  @Test
  void roomAdminWhoReturnsFirstAfterMoreThanTwoMinutesKeepsTheRole() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var annaAgain = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      ben.loseConnection();
      anna.loseConnection();
      letNobodyBeConnectedForMoreThanTwoMinutes(code);

      JsonNode viewOfAnna = annaAgain.returnToSeat(anna.sessionKey());

      assertThat(adminsIn(viewOfAnna)).containsExactly("Anna");
    }
  }

  @Test
  void formerRoomAdminWhoReturnsAfterTheHandoverSitsOnTheSeatAsAnOrdinaryPlayer() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var annaAgain = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      anna.loseConnection();
      ben.nextMessage();
      time.advanceBy(TWO_MINUTES);
      ben.nextMessage();

      JsonNode viewOfAnna = annaAgain.returnToSeat(anna.sessionKey());

      assertThat(selfIn(viewOfAnna)).isEqualTo("Anna");
      assertThat(nicknamesIn(teamOf(viewOfAnna, "RED"))).containsExactly("Anna");
      assertThat(adminsIn(viewOfAnna)).containsExactly("Ben");
      assertThat(adminsIn(ben.nextMessage())).containsExactly("Ben");
    }
  }

  private void letNobodyBeConnectedForMoreThanTwoMinutes(String code) {
    await().atMost(5, SECONDS).until(() -> nobodyIsConnectedIn(code));
    time.advanceBy(TWO_MINUTES.plusSeconds(1));
  }

  private boolean nobodyIsConnectedIn(String code) {
    return rooms.find(code).players().stream().noneMatch(Player::connected);
  }
}
