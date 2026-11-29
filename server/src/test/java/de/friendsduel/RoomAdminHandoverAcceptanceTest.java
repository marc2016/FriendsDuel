package de.friendsduel;

import static de.friendsduel.RoomViews.adminsIn;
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

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomAdminHandoverAcceptanceTest {

  private static final Duration TWO_MINUTES = Duration.ofMinutes(2);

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
}
