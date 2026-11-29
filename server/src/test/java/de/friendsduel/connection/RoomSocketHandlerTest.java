package de.friendsduel.connection;

import static java.util.concurrent.TimeUnit.MILLISECONDS;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import de.friendsduel.room.RoomRegistry;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.socket.CloseStatus;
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

  @Test
  void aPlayerWhoseConnectionBreaksWhileLeavingStillDisappearsForTheOthers() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(
        anna,
        """
        {"type":"openRoom","nickname":"Anna","team":"RED"}
        """);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));
    doThrow(new IllegalStateException("closed")).when(ben).sendMessage(any());

    receive(
        ben,
        """
        {"type":"leaveRoom"}
        """);

    assertThat(lastMessageTo(anna).findValuesAsString("nickname")).containsExactly("Anna");
  }

  @Test
  void handlesTheNextEventOfARoomOnlyOnceEveryoneWasShownThePreviousOne() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(
        anna,
        """
        {"type":"openRoom","nickname":"Anna","team":"RED"}
        """);
    String code = lastMessageTo(anna).get("code").asString();
    var benJoined = new CountDownLatch(1);
    var benJoinedWhileAnnaWasStillBeingShown = new AtomicBoolean();
    doAnswer(
            showingAnna -> {
              Thread.ofPlatform()
                  .start(() -> {
                    receiveUnchecked(ben, joinRoom(code, "Ben"));
                    benJoined.countDown();
                  });
              benJoinedWhileAnnaWasStillBeingShown.set(benJoined.await(300, MILLISECONDS));
              return null;
            })
        .doNothing()
        .when(anna)
        .sendMessage(any());

    receive(
        anna,
        """
        {"type":"changeTeam","team":"BLUE"}
        """);

    assertThat(benJoinedWhileAnnaWasStillBeingShown).isFalse();
    assertThat(benJoined.await(5, SECONDS)).isTrue();
  }

  @Test
  void aConnectionThatCannotBeWrittenToIsClosedInsteadOfLingeringWithoutASeat() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(
        anna,
        """
        {"type":"openRoom","nickname":"Anna","team":"RED"}
        """);
    String code = lastMessageTo(anna).get("code").asString();
    when(anna.isOpen()).thenReturn(true);
    doThrow(new IllegalStateException("cannot write")).when(anna).sendMessage(any());

    receive(ben, joinRoom(code, "Ben"));

    verify(anna).close(CloseStatus.SERVER_ERROR);
    assertThat(lastMessageTo(ben).findValuesAsString("nickname")).containsExactly("Anna", "Ben");
  }

  private void receiveUnchecked(WebSocketSession from, String json) {
    try {
      receive(from, json);
    } catch (Exception failure) {
      throw new IllegalStateException(failure);
    }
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
