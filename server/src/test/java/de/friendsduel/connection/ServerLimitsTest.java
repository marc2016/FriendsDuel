package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.RejectionException;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.web.socket.WebSocketSession;

class ServerLimitsTest {

  private static final String ORIGIN = "203.0.113.1";
  private static final String OTHER = "203.0.113.2";

  private final ArtificialTime time = new ArtificialTime();
  private final ServerLimits limits = new ServerLimits(time, 10, 3, 2, 2);

  @Test
  void aFullServerTakesNoFurtherRoom() {
    assertThatCode(() -> limits.requireOneMoreRoom(ORIGIN, 9)).doesNotThrowAnyException();
    assertThatThrownBy(() -> limits.requireOneMoreRoom(ORIGIN, 10))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("zu viele Räume");
  }

  @Test
  void anOriginOpensOnlySoManyRoomsAnHour() {
    for (int room = 0; room < 3; room++) {
      limits.requireOneMoreRoom(ORIGIN, 0);
      time.advanceBy(Duration.ofMinutes(10));
    }

    assertThatThrownBy(() -> limits.requireOneMoreRoom(ORIGIN, 0))
        .isInstanceOf(RejectionException.class);
    assertThatCode(() -> limits.requireOneMoreRoom(OTHER, 0)).doesNotThrowAnyException();
    time.advanceBy(Duration.ofMinutes(30));
    assertThatCode(() -> limits.requireOneMoreRoom(ORIGIN, 0)).doesNotThrowAnyException();
    assertThatThrownBy(() -> limits.requireOneMoreRoom(ORIGIN, 0))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void anOriginRegistersOnlySoOftenAnHour() {
    limits.requireOneMoreRegistration(ORIGIN);
    limits.requireOneMoreRegistration(ORIGIN);

    assertThatThrownBy(() -> limits.requireOneMoreRegistration(ORIGIN))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("zu viele Registrierungen");
  }

  @Test
  void aClosedConnectionMakesRoomForAnother() {
    WebSocketSession first = mock(WebSocketSession.class);
    WebSocketSession refused = mock(WebSocketSession.class);
    assertThat(limits.admit(first, ORIGIN)).isTrue();
    assertThat(limits.admit(mock(WebSocketSession.class), ORIGIN)).isTrue();
    assertThat(limits.admit(refused, ORIGIN)).isFalse();
    assertThat(limits.admit(mock(WebSocketSession.class), OTHER)).isTrue();

    limits.release(refused);
    assertThat(limits.admit(mock(WebSocketSession.class), ORIGIN)).isFalse();
    limits.release(first);
    assertThat(limits.admit(mock(WebSocketSession.class), ORIGIN)).isTrue();
  }

  @Test
  void aBurstOfMessagesPassesAndAFloodDoesNot() {
    WebSocketSession session = mock(WebSocketSession.class);
    limits.admit(session, ORIGIN);
    for (int message = 0; message < 450; message++) {
      assertThat(limits.allowsMessageOf(session)).isTrue();
    }
    assertThat(limits.allowsMessageOf(session)).isFalse();

    time.advanceBy(Duration.ofMillis(100));

    for (int message = 0; message < 15; message++) {
      assertThat(limits.allowsMessageOf(session)).isTrue();
    }
    assertThat(limits.allowsMessageOf(session)).isFalse();
  }
}
