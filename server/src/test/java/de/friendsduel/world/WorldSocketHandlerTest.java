package de.friendsduel.world;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import tools.jackson.databind.json.JsonMapper;

class WorldSocketHandlerTest {

  private final WorldSocketHandler handler =
      new WorldSocketHandler(JsonMapper.builder().build(), Clock.systemUTC());

  @AfterEach
  void stop() {
    handler.close();
  }

  private WebSocketSession enter(String id) throws Exception {
    WebSocketSession session = mock(WebSocketSession.class);
    when(session.getId()).thenReturn(id);
    when(session.isOpen()).thenReturn(true);
    handler.afterConnectionEstablished(session);
    return session;
  }

  private static String lastMessageTo(WebSocketSession session) throws Exception {
    var messages = ArgumentCaptor.forClass(TextMessage.class);
    verify(session, atLeastOnce()).sendMessage(messages.capture());
    return messages.getValue().getPayload();
  }

  @Test
  void whoEntersGetsTheWorldAndThenEveryonesPlaces() throws Exception {
    WebSocketSession session = enter("a");

    verify(session, timeout(2000).atLeast(2)).sendMessage(any());
    assertThat(lastMessageTo(session)).contains("\"type\":\"state\"", "\"id\":1");
  }

  @Test
  void theThirteenthIsTurnedAway() throws Exception {
    for (int i = 0; i < World.MOST_WALKERS; i++) {
      enter("walker " + i);
    }

    WebSocketSession late = enter("late");

    assertThat(lastMessageTo(late)).isEqualTo("{\"type\":\"full\"}");
    verify(late).close(CloseStatus.NORMAL);
  }

  @Test
  void anUnreadableMessageEndsTheConnection() throws Exception {
    WebSocketSession session = enter("a");

    handler.handleMessage(session, new TextMessage("{\"step\":1,\"x\":5,\"y\":0}"));
    verify(session, never()).close(any());
    handler.handleMessage(session, new TextMessage("walk"));

    verify(session).close(CloseStatus.BAD_DATA);
  }
}
