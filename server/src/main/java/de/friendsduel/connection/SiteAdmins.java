package de.friendsduel.connection;

import de.friendsduel.account.Accounts;
import de.friendsduel.protocol.SiteAdminSignedOut;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.siteadmin.SiteAdmin;
import java.util.Collection;
import java.util.Map;
import java.util.UUID;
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
  private final Accounts accounts;
  private final Map<WebSocketSession, SiteAdmin> signedIn = new ConcurrentHashMap<>();
  private final ExecutorService overviewSender =
      Executors.newSingleThreadExecutor(Thread.ofPlatform().daemon().factory());
  private final AtomicBoolean overviewDue = new AtomicBoolean();

  SiteAdmins(RoomRegistry rooms, Participants participants, Accounts accounts) {
    this.rooms = rooms;
    this.participants = participants;
    this.accounts = accounts;
  }

  // Checked once more after signing in: a role taken away meanwhile finds the session here or not
  // at all.
  void admit(WebSocketSession session, SiteAdmin admin) {
    signedIn.put(session, admin);
    require(session);
    roomsChanged();
  }

  // The role is looked up for every request, so that it ends the moment it is taken away.
  SiteAdmin require(WebSocketSession session) {
    SiteAdmin admin = signedIn.get(session);
    if (admin != null && admin.account() != null && !accounts.isSuperAdmin(admin.account())) {
      signedIn.remove(session);
      admin = null;
    }
    if (admin == null) {
      throw new RejectionException("Das darf nur der Hauptadmin.");
    }
    return admin;
  }

  void signOut(WebSocketSession session) {
    dismiss(session);
    participants.reply(session, new SiteAdminSignedOut());
  }

  /** Signs out every device on which the account uses the admin area. */
  void endAccessOf(UUID account) {
    signedIn.forEach((session, admin) -> {
      if (account.equals(admin.account())) {
        signOut(session);
      }
    });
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
      Collection<Room> all = rooms.all();
      signedIn.forEach((session, admin) ->
          participants.reply(session, RoomProjection.overviewOf(all, admin.username())));
    } catch (RuntimeException failure) {
      LOG.error("The overview for site admins could not be sent", failure);
    }
  }

  @Override
  public void close() {
    overviewSender.shutdownNow();
  }
}
