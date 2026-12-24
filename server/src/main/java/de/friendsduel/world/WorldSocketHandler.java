package de.friendsduel.world;

import de.friendsduel.world.WorldMessages.Full;
import de.friendsduel.world.WorldMessages.Move;
import de.friendsduel.world.WorldMessages.Welcome;
import java.io.IOException;
import java.time.Clock;
import java.util.Map;
import java.util.OptionalInt;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/**
 * The connection of the walking prototype for the hide-and-seek game (#236). It has a socket of its
 * own, because rooms send and save their whole view with every change, which is too much for twenty
 * steps a second.
 */
@Component
@ConditionalOnProperty("friendsduel.world-prototype.enabled")
public class WorldSocketHandler extends TextWebSocketHandler implements AutoCloseable {

  private static final Logger LOG = LoggerFactory.getLogger(WorldSocketHandler.class);
  private static final int SEND_LIMIT_MILLIS = 2_000;
  private static final int SEND_BUFFER_BYTES = 64 * 1024;
  private static final int LONGEST_MESSAGE_BYTES = 256;

  private record Connection(int id, WebSocketSession session) {}

  private final JsonMapper json;
  private final Clock clock;
  private final WorldMap map;
  private final World world;
  private final Map<String, Connection> connections = new ConcurrentHashMap<>();
  private final ScheduledExecutorService ticks =
      Executors.newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().factory());

  WorldSocketHandler(JsonMapper json, Clock clock) {
    this.json = json;
    this.clock = clock;
    this.map = WorldMap.load(json);
    this.world = new World(map);
    long pause = Math.round(1000 / StepAllowance.STEPS_PER_SECOND);
    ticks.scheduleAtFixedRate(this::showEveryone, pause, pause, TimeUnit.MILLISECONDS);
  }

  @Override
  public void afterConnectionEstablished(WebSocketSession session) throws IOException {
    OptionalInt id = world.enter(clock.instant());
    if (id.isEmpty()) {
      session.sendMessage(message(new Full()));
      session.close(CloseStatus.NORMAL);
      return;
    }
    session.setTextMessageSizeLimit(LONGEST_MESSAGE_BYTES);
    WebSocketSession sending =
        new ConcurrentWebSocketSessionDecorator(session, SEND_LIMIT_MILLIS, SEND_BUFFER_BYTES);
    connections.put(session.getId(), new Connection(id.getAsInt(), sending));
    sending.sendMessage(message(new Welcome(id.getAsInt(), map)));
  }

  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message)
      throws IOException {
    Connection connection = connections.get(session.getId());
    if (connection == null) {
      return;
    }
    try {
      world.move(
          connection.id(), json.readValue(message.getPayload(), Move.class), clock.instant());
    } catch (JacksonException unreadable) {
      session.close(CloseStatus.BAD_DATA);
    }
  }

  @Override
  public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
    Connection gone = connections.remove(session.getId());
    if (gone != null) {
      world.leave(gone.id());
    }
  }

  private void showEveryone() {
    try {
      World.Moment moment = world.moment(clock.instant());
      connections.values().forEach(connection -> show(connection, moment));
    } catch (RuntimeException failure) {
      LOG.error("The walkers could not be shown", failure);
    }
  }

  private void show(Connection connection, World.Moment moment) {
    try {
      connection.session().sendMessage(message(moment.stateFor(connection.id())));
    } catch (IOException | RuntimeException lost) {
      LOG.debug("A walker is no longer reachable", lost);
    }
  }

  private TextMessage message(Object content) {
    return new TextMessage(json.writeValueAsString(content));
  }

  @Override
  public void close() {
    ticks.shutdownNow();
  }
}
