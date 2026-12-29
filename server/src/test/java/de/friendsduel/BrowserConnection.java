package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.websocket.ContainerProvider;
import jakarta.websocket.WebSocketContainer;
import java.io.IOException;
import java.net.URI;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.function.Predicate;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

final class BrowserConnection implements AutoCloseable {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final String SHOW_PROFILE =
      """
      {"type":"showProfile"}
      """;
  private static final String SHOW_LEADERBOARD =
      """
      {"type":"showLeaderboard"}
      """;

  private final BlockingQueue<String> received;
  private final BlockingQueue<String> spectatorCounts;
  private final List<String> everythingReceived = new ArrayList<>();
  private final WebSocketSession session;
  private String sessionKey;
  private String siteAdminKey;

  private BrowserConnection(
      WebSocketSession session,
      BlockingQueue<String> received,
      BlockingQueue<String> spectatorCounts) {
    this.spectatorCounts = spectatorCounts;
    this.session = session;
    this.received = received;
  }

  static BrowserConnection open(int port) throws Exception {
    return open(port, new WebSocketHttpHeaders());
  }

  static BrowserConnection openForwardedFrom(String deviceAddress, int port) throws Exception {
    var headers = new WebSocketHttpHeaders();
    headers.add("X-Forwarded-For", deviceAddress);
    return open(port, headers);
  }

  private static BrowserConnection open(int port, WebSocketHttpHeaders headers) throws Exception {
    var received = new LinkedBlockingQueue<String>();
    var spectatorCounts = new LinkedBlockingQueue<String>();
    var session =
        new StandardWebSocketClient(containerForLargeViews())
            .execute(
                new TextWebSocketHandler() {
                  @Override
                  protected void handleTextMessage(WebSocketSession session, TextMessage message) {
                    // May come between any two answers, so it is kept apart from them.
                    if (message.getPayload().contains("\"type\":\"spectatorCount\"")) {
                      spectatorCounts.add(message.getPayload());
                    } else {
                      received.add(message.getPayload());
                    }
                  }
                },
                headers,
                URI.create("ws://localhost:" + port + "/ws"))
            .get(5, TimeUnit.SECONDS);
    return new BrowserConnection(session, received, spectatorCounts);
  }

  // A browser takes a view of any size, while the client container stops at 8 KiB by default.
  private static WebSocketContainer containerForLargeViews() {
    WebSocketContainer container = ContainerProvider.getWebSocketContainer();
    container.setDefaultMaxTextMessageBufferSize(1024 * 1024);
    return container;
  }

  void send(String json) throws Exception {
    session.sendMessage(new TextMessage(json));
  }

  int nextSpectatorCount() throws Exception {
    String message = spectatorCounts.poll(5, TimeUnit.SECONDS);
    assertThat(message).as("the number of spectators").isNotNull();
    return JSON.readTree(message).get("devices").asInt();
  }

  String openRoom(String nickname) throws Exception {
    return openRoomSeeingView(nickname).get("code").asString();
  }

  JsonNode openRoomSeeingView(String nickname) throws Exception {
    send(
        """
        {"type":"openRoom","nickname":"%s","team":"RED"}
        """
            .formatted(nickname));
    return nextMessage();
  }

  JsonNode findRoom(String code) throws Exception {
    send(
        """
        {"type":"findRoom","code":"%s"}
        """
            .formatted(code));
    return nextMessage();
  }

  JsonNode joinRoom(String code, String nickname, String team) throws Exception {
    send(
        """
        {"type":"joinRoom","code":"%s","nickname":"%s","team":"%s"}
        """
            .formatted(code, nickname, team));
    return nextMessage();
  }

  /**
   * For a site admin, whom an overview of the rooms may still reach before the view of the room.
   */
  JsonNode joinRoomWaitingForView(String code, String nickname, String team) throws Exception {
    JsonNode answer = joinRoom(code, nickname, team);
    return answer.get("type").asString().equals("roomOverview")
        ? nextMessageOfType("roomView")
        : answer;
  }

  JsonNode joinRoomWithAvatar(String code, String nickname, String team, String avatarJson)
      throws Exception {
    send(
        """
        {"type":"joinRoom","code":"%s","nickname":"%s","team":"%s","avatar":%s}
        """
            .formatted(code, nickname, team, avatarJson));
    return nextMessage();
  }

  JsonNode watchRoom(String code) throws Exception {
    send(
        """
        {"type":"watchRoom","code":"%s"}
        """
            .formatted(code));
    return nextMessage();
  }

  JsonNode signInAsSiteAdmin(String secret) throws Exception {
    send(
        """
        {"type":"signInAsSiteAdmin","secret":"%s"}
        """
            .formatted(secret));
    return overviewAfterTheKey();
  }

  JsonNode register(String username, String password) throws Exception {
    send(
        """
        {"type":"register","username":"%s","password":"%s"}
        """
            .formatted(username, password));
    return nextMessage();
  }

  JsonNode signIn(String username, String password) throws Exception {
    send(
        """
        {"type":"signIn","username":"%s","password":"%s"}
        """
            .formatted(username, password));
    return nextMessage();
  }

  JsonNode resumeAccount(String signInKey) throws Exception {
    send(
        """
        {"type":"resumeAccount","signInKey":"%s"}
        """
            .formatted(signInKey));
    return nextMessage();
  }

  JsonNode saveProfile(String nickname, String avatarJson) throws Exception {
    send(
        """
        {"type":"saveProfile","nickname":"%s","avatar":%s}
        """
            .formatted(nickname, avatarJson));
    return nextMessage();
  }

  JsonNode showProfile() throws Exception {
    send(SHOW_PROFILE);
    return nextMessage();
  }

  JsonNode showProfileWaitingForIt() throws Exception {
    send(SHOW_PROFILE);
    return nextMessageOfType("profileView");
  }

  JsonNode showLeaderboard() throws Exception {
    send(SHOW_LEADERBOARD);
    return nextMessage();
  }

  JsonNode showLeaderboardWaitingForIt() throws Exception {
    send(SHOW_LEADERBOARD);
    return nextMessageOfType("leaderboardView");
  }

  JsonNode changePassword(String currentPassword, String newPassword) throws Exception {
    send(
        """
        {"type":"changePassword","currentPassword":"%s","newPassword":"%s"}
        """
            .formatted(currentPassword, newPassword));
    return nextMessage();
  }

  JsonNode deleteOwnAccount(String password) throws Exception {
    send(
        """
        {"type":"deleteOwnAccount","password":"%s"}
        """
            .formatted(password));
    return nextMessage();
  }

  JsonNode signInAsSuperAdmin(String username, String password) throws Exception {
    send(
        """
        {"type":"signInAsSuperAdmin","username":"%s","password":"%s"}
        """
            .formatted(username, password));
    return overviewAfterTheKey();
  }

  JsonNode resumeSiteAdmin(String key) throws Exception {
    send(
        """
        {"type":"resumeSiteAdmin","key":"%s"}
        """
            .formatted(key));
    return nextMessage();
  }

  /** The key given with the last sign-in to the admin area. */
  String siteAdminKey() {
    return siteAdminKey;
  }

  private JsonNode overviewAfterTheKey() throws Exception {
    JsonNode answer = nextMessage();
    if (!answer.get("type").asString().equals("siteAdminSignedIn")) {
      return answer;
    }
    siteAdminKey = answer.get("key").asString();
    return nextMessage();
  }

  JsonNode showAccounts() throws Exception {
    send(
        """
        {"type":"showAccounts"}
        """);
    return nextMessage();
  }

  JsonNode resetPassword(String username, String newPassword) throws Exception {
    send(
        """
        {"type":"resetPassword","username":"%s","newPassword":"%s"}
        """
            .formatted(username, newPassword));
    return nextMessage();
  }

  JsonNode deleteAccount(String username) throws Exception {
    send(
        """
        {"type":"deleteAccount","username":"%s"}
        """
            .formatted(username));
    return nextMessage();
  }

  JsonNode showSiteSettings() throws Exception {
    send(
        """
        {"type":"showSiteSettings"}
        """);
    return nextMessageBesidesRoomOverviews();
  }

  JsonNode saveTmdbApiKey(String apiKey) throws Exception {
    send(
        """
        {"type":"saveTmdbApiKey","apiKey":"%s"}
        """
            .formatted(apiKey));
    return nextMessageBesidesRoomOverviews();
  }

  JsonNode removeTmdbApiKey() throws Exception {
    send(
        """
        {"type":"removeTmdbApiKey"}
        """);
    return nextMessageBesidesRoomOverviews();
  }

  JsonNode switchTestRound(boolean enabled) throws Exception {
    send(
        """
        {"type":"switchTestRound","enabled":%s}
        """
            .formatted(enabled));
    return nextMessageBesidesRoomOverviews();
  }

  JsonNode signOut() throws Exception {
    send(
        """
        {"type":"signOut"}
        """);
    return nextMessage();
  }

  void closeRoom(String code) throws Exception {
    send(
        """
        {"type":"closeRoom","code":"%s"}
        """
            .formatted(code));
  }

  void closeOwnRoom() throws Exception {
    send(
        """
        {"type":"closeOwnRoom"}
        """);
  }

  JsonNode returnToSeat(String sessionKey) throws Exception {
    send(
        """
        {"type":"returnToSeat","sessionKey":"%s"}
        """
            .formatted(sessionKey));
    return nextMessage();
  }

  void addTestRound(int points) throws Exception {
    addPlaylistEntry("testRound", "{\"points\":%d}".formatted(points));
  }

  void addPlaylistEntry(String roundType) throws Exception {
    send(
        """
        {"type":"addPlaylistEntry","roundType":"%s"}
        """
            .formatted(roundType));
  }

  void addPlaylistEntry(String roundType, String settings) throws Exception {
    send(
        """
        {"type":"addPlaylistEntry","roundType":"%s","settings":%s}
        """
            .formatted(roundType, settings));
  }

  void setMultiplier(int position, int multiplier) throws Exception {
    send(
        """
        {"type":"setMultiplier","position":%d,"multiplier":%d}
        """
            .formatted(position, multiplier));
  }

  void setPlaylistEntrySettings(int position, String settings) throws Exception {
    send(
        """
        {"type":"setPlaylistEntrySettings","position":%d,"settings":%s}
        """
            .formatted(position, settings));
  }

  void setMaxPlayers(int maxPlayers) throws Exception {
    send(
        """
        {"type":"setMaxPlayers","maxPlayers":%d}
        """
            .formatted(maxPlayers));
  }

  void setRoomLook(String look) throws Exception {
    send(
        """
        {"type":"setRoomLook","look":"%s"}
        """
            .formatted(look));
  }

  void startEvening() throws Exception {
    send(
        """
        {"type":"startMatch"}
        """);
  }

  /** Starts the evening and, as room admin, the first round at once without waiting on its card. */
  void startEveningPastTheCard() throws Exception {
    startEvening();
    startNextRound();
  }

  void buzz() throws Exception {
    send(
        """
        {"type":"buzz"}
        """);
  }

  void actInRound(String action, String text, Integer choice) throws Exception {
    var message = new LinkedHashMap<String, Object>();
    message.put("type", "actInRound");
    message.put("action", action);
    message.put("text", text);
    message.put("choice", choice);
    send(JSON.writeValueAsString(message));
  }

  void acceptAnnouncement() throws Exception {
    send(
        """
        {"type":"acceptAnnouncement"}
        """);
  }

  void startNextRound() throws Exception {
    send(
        """
        {"type":"startNextRound"}
        """);
  }

  void pauseEvening() throws Exception {
    send(
        """
        {"type":"pauseMatch"}
        """);
  }

  void resumeEvening() throws Exception {
    send(
        """
        {"type":"resumeMatch"}
        """);
  }

  void skipRound() throws Exception {
    send(
        """
        {"type":"skipRound"}
        """);
  }

  void correctScore(String team, int amount) throws Exception {
    send(
        """
        {"type":"correctScore","team":"%s","amount":%d}
        """
            .formatted(team, amount));
  }

  void removePlayer(String nickname) throws Exception {
    send(
        """
        {"type":"removePlayer","nickname":"%s"}
        """
            .formatted(nickname));
  }

  void movePlayer(String nickname, String team) throws Exception {
    send(
        """
        {"type":"movePlayer","nickname":"%s","team":"%s"}
        """
            .formatted(nickname, team));
  }

  void addBot(String level, String team) throws Exception {
    send(
        team == null
            ? """
            {"type":"addBot","level":"%s"}
            """
                .formatted(level)
            : """
            {"type":"addBot","level":"%s","team":"%s"}
            """
                .formatted(level, team));
  }

  void handOverAdmin(String nickname) throws Exception {
    send(
        """
        {"type":"handOverAdmin","nickname":"%s"}
        """
            .formatted(nickname));
  }

  void returnToLobby() throws Exception {
    send(
        """
        {"type":"returnToLobby"}
        """);
  }

  JsonNode nextView() throws Exception {
    return nextMessageOfType("roomView");
  }

  JsonNode nextRejection() throws Exception {
    return nextMessageOfType("rejected");
  }

  static void skipViews(int views, BrowserConnection... devices) throws Exception {
    for (var device : devices) {
      for (int view = 0; view < views; view++) {
        device.nextView();
      }
    }
  }

  JsonNode nextViewOfARound() throws Exception {
    JsonNode view = nextView();
    while (!view.get("phase").asString().equals("ROUND")) {
      view = nextView();
    }
    return view;
  }

  JsonNode nextViewWhere(Predicate<JsonNode> wanted) throws Exception {
    JsonNode view = nextView();
    while (!wanted.test(view)) {
      view = nextView();
    }
    return view;
  }

  JsonNode nextViewIn(String phase) throws Exception {
    JsonNode view = nextView();
    while (!view.get("phase").asString().equals(phase)) {
      view = nextView();
    }
    return view;
  }

  JsonNode nextMessageOfType(String type) throws Exception {
    JsonNode message = nextMessage();
    while (!message.get("type").asString().equals(type)) {
      message = nextMessage();
    }
    return message;
  }

  /**
   * Reads messages until none comes for a second and returns the last one, or null if none came.
   */
  JsonNode lastMessageOnceQuiet() throws Exception {
    JsonNode last = null;
    String payload;
    while ((payload = received.poll(1, TimeUnit.SECONDS)) != null) {
      everythingReceived.add(payload);
      last = JSON.readTree(payload);
    }
    return last;
  }

  JsonNode nextMessage() throws Exception {
    String payload = received.poll(5, TimeUnit.SECONDS);
    assertThat(payload).as("message from server").isNotNull();
    everythingReceived.add(payload);
    JsonNode message = JSON.readTree(payload);
    if (message.get("type").asString().equals("seatGranted")) {
      sessionKey = message.get("sessionKey").asString();
      return nextMessage();
    }
    return message;
  }

  // A site admin is sent the overview of the rooms whenever a room changes, on a thread of its
  // own. Saving site settings changes every room, so the overview can arrive before the reply.
  JsonNode nextMessageBesidesRoomOverviews() throws Exception {
    JsonNode message = nextMessage();
    while (message.get("type").asString().equals("roomOverview")) {
      message = nextMessage();
    }
    return message;
  }

  void expectNoFurtherMessage() throws InterruptedException {
    assertThat(received.poll(300, TimeUnit.MILLISECONDS))
        .as("further message from server")
        .isNull();
  }

  /** Takes what has arrived so far, without waiting, and tells whether a view had this phase. */
  boolean sawViewInPhaseSoFar(String phase) throws InterruptedException {
    boolean seen = false;
    String payload;
    while ((payload = received.poll(50, TimeUnit.MILLISECONDS)) != null) {
      everythingReceived.add(payload);
      JsonNode message = JSON.readTree(payload);
      seen |=
          message.get("type").asString().equals("roomView")
              && message.get("phase").asString().equals(phase);
    }
    return seen;
  }

  void skipEverythingSoFar() throws InterruptedException {
    while (received.poll(300, TimeUnit.MILLISECONDS) != null) {}
  }

  String sessionKey() {
    return sessionKey;
  }

  List<String> everythingReceived() {
    return everythingReceived;
  }

  void loseConnection() throws IOException {
    session.close();
  }

  @Override
  public void close() throws IOException {
    session.close();
  }
}
