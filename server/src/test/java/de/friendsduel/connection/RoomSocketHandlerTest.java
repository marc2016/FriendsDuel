package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import de.friendsduel.room.RoomRegistry;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class RoomSocketHandlerTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final RoomSocketHandler handler =
      new RoomSocketHandler(JSON, new RoomRegistry(), new Participants(JSON));

  @Test
  void aBrokenConnectionDoesNotKeepTheOtherParticipantsFromSeeingChanges() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession cleo = mock(WebSocketSession.class);
    receive(
        anna,
        """
        {"type":"openRoom","nickname":"Anna","team":"RED"}
        """);
    String code = lastMessageTo(anna).get("code").asString();
    receive(ben, joinRoom(code, "Ben"));
    doThrow(new IllegalStateException("closed")).when(ben).sendMessage(any());

    receive(cleo, joinRoom(code, "Cleo"));

    assertThat(lastMessageTo(anna).findValuesAsString("nickname"))
        .containsExactly("Anna", "Ben", "Cleo");
    assertThat(lastMessageTo(cleo).findValuesAsString("nickname"))
        .containsExactly("Anna", "Ben", "Cleo");
  }

  private void receive(WebSocketSession from, String json) throws Exception {
    handler.handleMessage(from, new TextMessage(json));
  }

  private static String joinRoom(String code, String nickname) {
    return """
    {"type":"joinRoom","code":"%s","nickname":"%s","team":"RED"}
    """
        .formatted(code, nickname);
  }

  private static JsonNode lastMessageTo(WebSocketSession participant) throws Exception {
    var sent = ArgumentCaptor.forClass(TextMessage.class);
    verify(participant, atLeastOnce()).sendMessage(sent.capture());
    return JSON.readTree(sent.getValue().getPayload());
  }
}
