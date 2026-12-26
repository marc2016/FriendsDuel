package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class RoomCodeAttemptsTest {

  private static final String ORIGIN = "203.0.113.1";

  private final ArtificialTime time = new ArtificialTime();
  private final RoomCodeAttempts attempts = new RoomCodeAttempts(time);

  @Test
  void twentyDifferentWrongCodesMakeTheOriginWait() {
    for (int code = 0; code < 20; code++) {
      assertThatCode(() -> attempts.requireNoWait(ORIGIN)).doesNotThrowAnyException();
      attempts.wrong(ORIGIN, "WRONG" + code);
    }

    assertThatThrownBy(() -> attempts.requireNoWait(ORIGIN))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zu viele Fehlversuche. Versuche es in 10 Sekunden noch einmal.");
    assertThatCode(() -> attempts.requireNoWait("203.0.113.2")).doesNotThrowAnyException();
    time.advanceBy(Duration.ofSeconds(10));
    assertThatCode(() -> attempts.requireNoWait(ORIGIN)).doesNotThrowAnyException();
  }

  @Test
  void anOldLinkThatAsksForTheSameCodeAgainAndAgainCountsOnce() {
    for (int reconnect = 0; reconnect < 50; reconnect++) {
      attempts.wrong(ORIGIN, reconnect % 2 == 0 ? "K7PQM" : "k7pqm");
    }

    assertThatCode(() -> attempts.requireNoWait(ORIGIN)).doesNotThrowAnyException();
  }
}
