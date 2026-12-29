package de.friendsduel.connection;

import static java.lang.Thread.State.BLOCKED;
import static java.util.concurrent.TimeUnit.MILLISECONDS;
import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import de.friendsduel.account.AccountSessions;
import de.friendsduel.account.Accounts;
import de.friendsduel.room.InMemoryRoomStore;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.ShowAdvance;
import de.friendsduel.round.BotMinds;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.posterround.tmdb.TmdbClient;
import de.friendsduel.signin.KeyHash;
import de.friendsduel.siteadmin.AdminLog;
import de.friendsduel.siteadmin.SiteAdminKeys;
import de.friendsduel.siteadmin.SiteAdminSignIn;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.stats.Evenings;
import de.friendsduel.stats.Ratings;
import de.friendsduel.stats.Usage;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.http.HttpHeaders;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.SessionLimitExceededException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class RoomSocketHandlerTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final RoundTypes NO_ROUND_TYPES = new RoundTypes(List.of(), JSON);

  private static final String OPEN_ROOM_AS_ANNA =
      """
      {"type":"openRoom","nickname":"Anna","team":"RED"}
      """;

  private static final String KEY_OF_A_MISSING_ROOM = "key-of-a-missing-room";

  private static final String SITE_ADMIN_SECRET = "geheim";
  private static final String SIGN_IN_AS_SITE_ADMIN =
      """
      {"type":"signInAsSiteAdmin","secret":"%s"}
      """
          .formatted(SITE_ADMIN_SECRET);

  private static final String LEAVE_ROOM =
      """
      {"type":"leaveRoom"}
      """;
  private static final String CHANGE_TO_BLUE =
      """
      {"type":"changeTeam","team":"BLUE"}
      """;

  private final RoomRegistry rooms = new RoomRegistry(new InMemoryRoomStore(), Clock.systemUTC());
  private final Participants participants =
      new Participants(JSON, NO_ROUND_TYPES, Clock.systemUTC(), new InMemorySeatKeyStore());
  private static final DeviceOrigins ORIGIN_OF_EVERY_DEVICE =
      new DeviceOrigins("localhost", 0) {
        @Override
        String of(WebSocketSession session) {
          return "203.0.113.1";
        }
      };

  private final List<Runnable> scheduled = new CopyOnWriteArrayList<>();
  private final AccountSessions accountSessions = mock(AccountSessions.class);
  private final RoomSocketHandler handler =
      new RoomSocketHandler(
          JSON,
          rooms,
          participants,
          Clock.systemUTC(),
          (moment, action) -> scheduled.add(action),
          NO_ROUND_TYPES,
          new SiteAdminSignIn(SITE_ADMIN_SECRET, Clock.systemUTC()),
          new SiteAdmins(rooms, participants, mock(Accounts.class), mock(SiteAdminKeys.class)),
          mock(SiteSettings.class),
          mock(TmdbClient.class),
          ORIGIN_OF_EVERY_DEVICE,
          mock(Accounts.class),
          accountSessions,
          mock(Evenings.class),
          BotMinds.NONE,
          mock(RoomAiKeySettings.class),
          mock(AdminLog.class),
          mock(Usage.class),
          mock(Ratings.class),
          mock(ServerStatus.class),
          mock(ReportDesk.class),
          mock(ContentDesk.class),
          new RoomCodeAttempts(Clock.systemUTC()),
          new ServerLimits(Clock.systemUTC(), 5000, 60, 40, 200),
          false,
          Duration.ZERO,
          ShowPace.NONE,
          ShowAdvance.AUTOMATIC);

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

    receive(ben, LEAVE_ROOM);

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

    receive(anna, CHANGE_TO_BLUE);

    assertThat(benJoinedWhileAnnaWasStillBeingShown).isFalse();
    assertThat(benJoined.await(5, SECONDS)).isTrue();
  }

  @Test
  void aConnectionThatCannotBeShownAChangeOfItsRoomIsClosed() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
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

  @Test
  void aBrowserThatReturnsWhileItsPlayerIsLeavingIsToldThatItSitsInNoRoom() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession benAgain = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));
    String returnOfBen = returnToSeat(sessionKeyGrantedTo(ben));
    var returning = new AtomicReference<Thread>();
    doAnswer(
            showingAnna -> {
              returning.set(
                  Thread.ofPlatform().start(() -> receiveUnchecked(benAgain, returnOfBen)));
              await().atMost(5, SECONDS).until(() -> returning.get().getState() == BLOCKED);
              receive(ben, LEAVE_ROOM);
              return null;
            })
        .doNothing()
        .when(anna)
        .sendMessage(any());

    receive(anna, CHANGE_TO_BLUE);
    returning.get().join(5_000);

    assertThat(lastMessageTo(benAgain).get("type").asString()).isEqualTo("roomLeft");
  }

  @Test
  void aConnectionThatCannotBeToldThatItLeftTheRoomIsClosed() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));
    doThrow(new IllegalStateException("cannot write")).when(ben).sendMessage(any());

    receive(ben, LEAVE_ROOM);

    verify(ben).close(CloseStatus.SERVER_ERROR);
  }

  @Test
  void aConnectionThatCannotBeToldTheRoomItAskedForIsClosed() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession visitor = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    doThrow(new IOException("cannot write")).when(visitor).sendMessage(any());

    receive(
        visitor,
        """
        {"type":"findRoom","code":"%s"}
        """
            .formatted(lastMessageTo(anna).get("code").asString()));

    verify(visitor).close(CloseStatus.SERVER_ERROR);
  }

  @Test
  void aConnectionThatCannotBeToldWhyItWasRejectedIsClosed() throws Exception {
    WebSocketSession visitor = mock(WebSocketSession.class);
    doThrow(new IOException("cannot write")).when(visitor).sendMessage(any());

    receive(visitor, LEAVE_ROOM);

    verify(visitor).close(CloseStatus.SERVER_ERROR);
  }

  @Test
  void aConnectionThatCannotBeToldThatItsSessionKeyHoldsNoSeatIsClosed() throws Exception {
    WebSocketSession visitor = mock(WebSocketSession.class);
    doThrow(new IOException("cannot write")).when(visitor).sendMessage(any());

    receive(visitor, returnToSeat("made-up-key"));

    verify(visitor).close(CloseStatus.SERVER_ERROR);
  }

  @Test
  void aBrowserReturningWithTheKeyOfASavedRoomThatWasNotRestoredIsToldSoAndMayOpenARoom()
      throws Exception {
    RoomSocketHandler handlerWithKeyOfMissingRoom = handlerWithSeatKeyOfAMissingRoom();
    WebSocketSession browser = mock(WebSocketSession.class);

    handlerWithKeyOfMissingRoom.handleMessage(
        browser, new TextMessage(returnToSeat(KEY_OF_A_MISSING_ROOM)));
    JsonNode answer = lastMessageTo(browser);
    handlerWithKeyOfMissingRoom.handleMessage(browser, new TextMessage(OPEN_ROOM_AS_ANNA));

    assertThat(answer.get("type").asString()).isEqualTo("rejected");
    assertThat(answer.get("message").asString())
        .isEqualTo("Dieser Raum ist gerade nicht verfügbar.");
    assertThat(lastMessageTo(browser).findValuesAsString("nickname")).containsExactly("Anna");
  }

  @Test
  void aMessageThatCannotBeReadIsRejectedWithoutClosingTheConnection() throws Exception {
    WebSocketSession browser = mock(WebSocketSession.class);

    receive(browser, "{\"type\":");

    assertThat(lastMessageTo(browser).get("type").asString()).isEqualTo("rejected");
    assertThat(lastMessageTo(browser).get("message").asString())
        .isEqualTo("Diese Nachricht verstehe ich nicht.");
    verify(browser, never()).close(any());
  }

  @Test
  void aCorrectionBeyondTheRangeOfNumbersIsRejectedWithoutClosingTheConnection() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);

    receive(anna, "{\"type\":\"correctScore\",\"team\":\"RED\",\"amount\":99999999999}");

    assertThat(lastMessageTo(anna).get("message").asString())
        .isEqualTo("Diese Nachricht verstehe ich nicht.");
    verify(anna, never()).close(any());
  }

  @Test
  void aTimerThatFiresForARoomThatIsGoneLeavesNothingBehindForThatRoom() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession siteAdmin = connectionFrom("203.0.113.1");
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    receive(anna, LEAVE_ROOM);
    receive(siteAdmin, SIGN_IN_AS_SITE_ADMIN);
    receive(siteAdmin, "{\"type\":\"closeRoom\",\"code\":\"%s\"}".formatted(code));

    scheduled.forEach(Runnable::run);

    assertThat(scheduled).isNotEmpty();
    assertThat(handler.takesTurnsFor(code)).isFalse();
  }

  @Test
  void aConnectionWhoseSeatIsInARoomThatIsGoneIsStillCleanedUpWhenItCloses() {
    WebSocketSession browser = mock(WebSocketSession.class);
    participants.moveSeatTo(browser, new Seat("ZZZZZ", new Nickname("Anna")));

    handler.afterConnectionClosed(browser, CloseStatus.GOING_AWAY);

    assertThat(participants.seatIfAny(browser)).isEmpty();
  }

  @Test
  void aClosedConnectionIsNoLongerKeptAsSignedIn() {
    WebSocketSession browser = mock(WebSocketSession.class);

    handler.afterConnectionClosed(browser, CloseStatus.GOING_AWAY);

    verify(accountSessions).forget(browser);
  }

  @Test
  void aConnectionThatLostItsSeatToANewerOneWhileLeavingDoesNotTakeThePlayerOutOfTheRoom()
      throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession benAgain = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));
    String returnOfBen = returnToSeat(sessionKeyGrantedTo(ben));
    var leaving = new AtomicReference<Thread>();
    doAnswer(
            showingAnna -> {
              leaving.set(Thread.ofPlatform().start(() -> receiveUnchecked(ben, LEAVE_ROOM)));
              await().atMost(5, SECONDS).until(() -> leaving.get().getState() == BLOCKED);
              receive(benAgain, returnOfBen);
              return null;
            })
        .doNothing()
        .when(anna)
        .sendMessage(any());

    receive(anna, CHANGE_TO_BLUE);
    leaving.get().join(5_000);

    assertThat(lastMessageTo(ben).toString()).contains("rejected", "Du bist in keinem Raum.");
    assertThat(lastMessageTo(anna).findValuesAsString("nickname")).containsExactly("Ben", "Anna");
    assertThat(lastMessageTo(benAgain).findValuesAsString("nickname"))
        .containsExactly("Ben", "Anna");
  }

  @Test
  void aConnectionThatCannotBeGivenItsSessionKeyIsClosedOnceEveryoneWasShownTheRoom()
      throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    doThrow(new IllegalStateException("cannot write")).doNothing().when(ben).sendMessage(any());

    receive(ben, joinRoom(lastMessageTo(anna).get("code").asString(), "Ben"));

    InOrder order = inOrder(anna, ben);
    order.verify(anna, atLeastOnce()).sendMessage(any());
    order.verify(ben).close(CloseStatus.SERVER_ERROR);
    assertThat(lastMessageTo(anna).findValuesAsString("nickname")).containsExactly("Anna", "Ben");
  }

  @Test
  void aScreenWhoseConnectionClosedIsShownNoFurtherChanges() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession ben = mock(WebSocketSession.class);
    WebSocketSession screen = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    receive(screen, watchRoom(code));

    handler.afterConnectionClosed(screen, CloseStatus.GOING_AWAY);
    receive(ben, joinRoom(code, "Ben"));

    verify(screen, times(1)).sendMessage(any());
  }

  @Test
  void aConnectionThatWatchesARoomCannotTakeASeat() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    WebSocketSession screen = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();
    receive(screen, watchRoom(code));

    receive(screen, joinRoom(code, "Ben"));

    assertThat(lastMessageTo(screen).get("type").asString()).isEqualTo("rejected");
    assertThat(lastMessageTo(screen).get("message").asString())
        .isEqualTo("Du bist bereits in einem Raum.");
    assertThat(lastMessageTo(anna).findValuesAsString("nickname")).containsExactly("Anna");
  }

  @Test
  void aConnectionThatHasASeatCannotAlsoWatchARoom() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);
    String code = lastMessageTo(anna).get("code").asString();

    receive(anna, watchRoom(code));

    assertThat(lastMessageTo(anna).get("type").asString()).isEqualTo("rejected");
    assertThat(lastMessageTo(anna).get("message").asString())
        .isEqualTo("Du bist bereits in einem Raum.");
  }

  @Test
  void aSiteAdminWhoseConnectionStallsHoldsUpNoRoomAndStillGetsTheCurrentOverviewAfterwards()
      throws Exception {
    WebSocketSession siteAdmin = connectionFrom("203.0.113.1");
    WebSocketSession anna = mock(WebSocketSession.class);
    var stall = new CountDownLatch(1);
    doAnswer(
            writing -> {
              stall.await();
              return null;
            })
        .when(siteAdmin)
        .sendMessage(any());
    Thread.ofPlatform().start(() -> receiveUnchecked(siteAdmin, SIGN_IN_AS_SITE_ADMIN));
    verify(siteAdmin, timeout(5_000)).sendMessage(any());

    Thread opening = Thread.ofPlatform().start(() -> receiveUnchecked(anna, OPEN_ROOM_AS_ANNA));
    opening.join(2_000);
    boolean openedWhileTheSiteAdminStalled = !opening.isAlive();
    stall.countDown();

    assertThat(openedWhileTheSiteAdminStalled).isTrue();
    String code = lastMessageTo(anna).get("code").asString();
    await()
        .atMost(5, SECONDS)
        .untilAsserted(() ->
            assertThat(lastMessageTo(siteAdmin).get("rooms").findValuesAsString("code"))
                .contains(code));
  }

  private static WebSocketSession connectionFrom(String address) {
    WebSocketSession connection = mock(WebSocketSession.class);
    when(connection.getHandshakeHeaders()).thenReturn(new HttpHeaders());
    when(connection.getRemoteAddress()).thenReturn(new InetSocketAddress(address, 50_000));
    return connection;
  }

  // A saved room that cannot be read is left out at a restart; its keys stay.
  private RoomSocketHandler handlerWithSeatKeyOfAMissingRoom() {
    var seatKeyStore = new InMemorySeatKeyStore();
    seatKeyStore.save(
        new SeatKey(KeyHash.of(KEY_OF_A_MISSING_ROOM), "ZZZZZ", new Nickname("Anna"), false));
    var participantsWithKey =
        new Participants(JSON, NO_ROUND_TYPES, Clock.systemUTC(), seatKeyStore);
    return new RoomSocketHandler(
        JSON,
        rooms,
        participantsWithKey,
        Clock.systemUTC(),
        (moment, action) -> {},
        NO_ROUND_TYPES,
        new SiteAdminSignIn(SITE_ADMIN_SECRET, Clock.systemUTC()),
        new SiteAdmins(rooms, participantsWithKey, mock(Accounts.class), mock(SiteAdminKeys.class)),
        mock(SiteSettings.class),
        mock(TmdbClient.class),
        ORIGIN_OF_EVERY_DEVICE,
        mock(Accounts.class),
        mock(AccountSessions.class),
        mock(Evenings.class),
        BotMinds.NONE,
        mock(RoomAiKeySettings.class),
        mock(AdminLog.class),
        mock(Usage.class),
        mock(Ratings.class),
        mock(ServerStatus.class),
        mock(ReportDesk.class),
        mock(ContentDesk.class),
        new RoomCodeAttempts(Clock.systemUTC()),
        new ServerLimits(Clock.systemUTC(), 5000, 60, 40, 200),
        false,
        Duration.ZERO,
        ShowPace.NONE,
        ShowAdvance.AUTOMATIC);
  }

  private void receiveUnchecked(WebSocketSession from, String json) {
    try {
      receive(from, json);
    } catch (Exception failure) {
      throw new IllegalStateException(failure);
    }
  }

  @Test
  void aWaveOfAPlayerWhoIsNotBeingGreetedIsRejected() throws Exception {
    WebSocketSession anna = mock(WebSocketSession.class);
    receive(anna, OPEN_ROOM_AS_ANNA);

    receive(
        anna,
        """
        {"type":"wave"}
        """);

    assertThat(lastMessageTo(anna).toString())
        .contains("rejected", "Du wirst gerade nicht begrüßt.");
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

  private static String watchRoom(String code) {
    return """
    {"type":"watchRoom","code":"%s"}
    """
        .formatted(code);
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
    // How many devices watch is told in addition, after any other message.
    return sent.getAllValues().reversed().stream()
        .map(message -> JSON.readTree(message.getPayload()))
        .filter(message -> !message.get("type").asString().equals("spectatorCount"))
        .findFirst()
        .orElseThrow();
  }
}
