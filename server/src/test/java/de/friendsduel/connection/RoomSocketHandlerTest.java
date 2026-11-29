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
import org.springframework.web.socket.handler.SessionLimitExceededException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class RoomSocketHandlerTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private static final String OPEN_ROOM_AS_ANNA =
      """
      {"type":"openRoom","nickname":"Anna","team":"RED"}
      """;

  private final RoomSocketHandler handler =
      new RoomSocketHandler(JSON, new RoomRegistry(), new Participants(JSON));

  @Test
  void aBrokenConnectionDoesNotKeepTheOtherParticipantsFromSeeingChanges() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession cleo = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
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
    receive(anna, OPEN_ROOM_AS_ANNA);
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
    receive(anna, OPEN_ROOM_AS_ANNA);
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
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    when(anna.isOpen()).thenReturn(true);
    doThrow(new IllegalStateException("cannot write")).when(anna).sendMessage(any());

    receive(ben, joinRoom(code, "Ben"));

    verify(anna).close(CloseStatus.SERVER_ERROR);
    assertThat(lastMessageTo(ben).findValuesAsString("nickname")).containsExactly("Anna", "Ben");
  }

  @Test
  void aPlayerWhoReturnedOverANewConnectionStaysPresentWhenTheOldConnectionClosesAfterwards()
      throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession benAgain = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));
    receive(benAgain, returnToSeat(sessionKeyGrantedTo(ben)));

    handler.afterConnectionClosed(ben, CloseStatus.GOING_AWAY);

    assertThat(connectedIn(lastMessageTo(anna), "Ben")).isTrue();
    assertThat(connectedIn(lastMessageTo(benAgain), "Ben")).isTrue();
  }

  @Test
  void aConnectionThatAlreadyHasASeatCannotMoveToAnotherSeat() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));

    receive(anna, returnToSeat(sessionKeyGrantedTo(ben)));

    assertThat(lastMessageTo(anna).get("type").asString()).isEqualTo("rejected");
    assertThat(lastMessageTo(anna).get("message").asString())
        .isEqualTo("Du bist bereits in einem Raum.");
  }

  @Test
  void aPlayerWhoseConnectionCannotBeWrittenToIsShownAsAbsentToTheOthers() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession cleo = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    receive(ben, joinRoom(code, "Ben"));
    doThrow(new IllegalStateException("cannot write")).when(ben).sendMessage(any());
    doAnswer(
            closing -> {
              handler.afterConnectionClosed(ben, CloseStatus.SERVER_ERROR);
              return null;
            })
        .when(ben)
        .close(any());

    receive(cleo, joinRoom(code, "Cleo"));

    for (JsonNode view : new JsonNode[] {lastMessageTo(anna), lastMessageTo(cleo)}) {
      assertThat(view.findValuesAsString("nickname")).containsExactly("Anna", "Ben", "Cleo");
      assertThat(connectedIn(view, "Ben")).isFalse();
    }
  }

  @Test
  void aConnectionThatNoLongerTakesMessagesDoesNotKeepTheOthersFromSeeingChanges()
      throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession cleo = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    receive(ben, joinRoom(code, "Ben"));
    doThrow(new SessionLimitExceededException("too slow", CloseStatus.SESSION_NOT_RELIABLE))
        .when(ben)
        .sendMessage(any());

    receive(cleo, joinRoom(code, "Cleo"));

    assertThat(lastMessageTo(anna).findValuesAsString("nickname"))
        .containsExactly("Anna", "Ben", "Cleo");
    assertThat(lastMessageTo(cleo).findValuesAsString("nickname"))
        .containsExactly("Anna", "Ben", "Cleo");
    verify(ben).close(CloseStatus.SERVER_ERROR);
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

  private static String returnToSeat(String sessionKey) {
    return """
    {"type":"returnToSeat","sessionKey":"%s"}
    """
        .formatted(sessionKey);
  }

  private static String sessionKeyGrantedTo(WebSocketSession participant) throws Exception {
    var sent = ArgumentCaptor.forClass(TextMessage.class);
    verify(participant, atLeastOnce()).sendMessage(sent.capture());
    for (TextMessage message : sent.getAllValues()) {
      JsonNode content = JSON.readTree(message.getPayload());
      if (content.get("type").asString().equals("seatGranted")) {
        return content.get("sessionKey").asString();
      }
    }
    throw new AssertionError("no session key was granted");
  }

  private static boolean connectedIn(JsonNode view, String nickname) {
    for (JsonNode team : view.get("teams")) {
      for (JsonNode player : team.get("players")) {
        if (player.get("nickname").asString().equals(nickname)) {
          return player.get("connected").asBoolean();
        }
      }
    }
    throw new AssertionError("no player " + nickname + " in " + view);
  }

  private static JsonNode lastMessageTo(WebSocketSession participant) throws Exception {
    var sent = ArgumentCaptor.forClass(TextMessage.class);
    verify(participant, atLeastOnce()).sendMessage(sent.capture());
    return JSON.readTree(sent.getValue().getPayload());
  }
}
