package de.friendsduel.connection;

import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.RoomRegistry;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.atomic.AtomicBoolean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

@Component
class SiteAdmins implements AutoCloseable {

  private static final Logger LOG = LoggerFactory.getLogger(SiteAdmins.class);

  private final RoomRegistry rooms;
  private final Participants participants;
  private final Set<WebSocketSession> signedIn = ConcurrentHashMap.newKeySet();
  private final ExecutorService overviewSender =
      Executors.newSingleThreadExecutor(Thread.ofPlatform().daemon().factory());
  private final AtomicBoolean overviewDue = new AtomicBoolean();

  SiteAdmins(RoomRegistry rooms, Participants participants) {
    this.rooms = rooms;
    this.participants = participants;
  }

  void admit(WebSocketSession session) {
    signedIn.add(session);
    roomsChanged();
  }

  void require(WebSocketSession session) {
    if (!signedIn.contains(session)) {
      throw new RejectionException("Das darf nur der Hauptadmin.");
    }
  }

  void dismiss(WebSocketSession session) {
    signedIn.remove(session);
  }

  // Rooms only mark the overview as due. One thread of its own takes the latest overview and
  // sends it, so a slow site admin holds up no room and overviews arrive in order.
  void roomsChanged() {
    if (!signedIn.isEmpty() && overviewDue.compareAndSet(false, true)) {
      try {
        overviewSender.execute(this::sendOverview);
      } catch (RejectedExecutionException shuttingDown) {
        overviewDue.set(false);
      }
    }
  }

  private void sendOverview() {
    overviewDue.set(false);
    try {
      ServerMessage overview = RoomProjection.overviewOf(rooms.all());
      signedIn.forEach(session -> participants.reply(session, overview));
    } catch (RuntimeException failure) {
      LOG.error("The overview for site admins could not be sent", failure);
    }
  }

  @Override
  public void close() {
    overviewSender.shutdownNow();
  }
}
