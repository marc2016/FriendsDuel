package de.friendsduel.connection;

import de.friendsduel.account.Accounts;
import de.friendsduel.protocol.SiteAdminSignedIn;
import de.friendsduel.protocol.SiteAdminSignedOut;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.siteadmin.SiteAdmin;
import de.friendsduel.siteadmin.SiteAdminKeys;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.atomic.AtomicBoolean;
import org.jspecify.annotations.Nullable;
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
  private final SiteAdminKeys keys;
  private final Map<WebSocketSession, SignedIn> signedIn = new ConcurrentHashMap<>();
  private final ExecutorService overviewSender =
      Executors.newSingleThreadExecutor(Thread.ofPlatform().daemon().factory());
  private final AtomicBoolean overviewDue = new AtomicBoolean();

  /**
   * @param key with which the device returns, unless none could be saved
   */
  private record SignedIn(SiteAdmin admin, @Nullable String key) {}

  SiteAdmins(RoomRegistry rooms, Participants participants, Accounts accounts, SiteAdminKeys keys) {
    this.rooms = rooms;
    this.participants = participants;
    this.accounts = accounts;
    this.keys = keys;
  }

  /** Lets the device in and gives it a key, so that it stays signed in. */
  void signIn(WebSocketSession session, SiteAdmin admin) {
    Optional<String> key = keys.issueTo(admin);
    key.ifPresent(issued -> participants.reply(session, new SiteAdminSignedIn(issued)));
    admit(session, admin, key.orElse(null));
  }

  /** Lets the device in again with the key of an earlier sign-in, or tells it to sign in anew. */
  void resume(WebSocketSession session, String key) {
    Optional<SiteAdmin> admin = keys.resume(key);
    if (admin.isEmpty()) {
      signOut(session);
      return;
    }
    if (!stillHasTheRole(admin.get())) {
      keys.withdraw(key);
      signOut(session);
      return;
    }
    admit(session, admin.get(), key);
  }

  // Checked once more after signing in: a role taken away meanwhile finds the session here or not
  // at all.
  private void admit(WebSocketSession session, SiteAdmin admin, @Nullable String key) {
    signedIn.put(session, new SignedIn(admin, key));
    require(session);
    roomsChanged();
  }

  // The role is looked up for every request, so that it ends the moment it is taken away.
  SiteAdmin require(WebSocketSession session) {
    SignedIn access = signedIn.get(session);
    if (access != null && !stillHasTheRole(access.admin())) {
      signedIn.remove(session);
      access = null;
    }
    if (access == null) {
      throw new RejectionException("Das darf nur der Hauptadmin.");
    }
    return access.admin();
  }

  private boolean stillHasTheRole(SiteAdmin admin) {
    return admin.account() == null || accounts.isSuperAdmin(admin.account());
  }

  /** Signs out the device, with all its open pages of the admin area. */
  void signOut(WebSocketSession session) {
    SignedIn access = signedIn.get(session);
    if (access == null || access.key() == null) {
      tellSignedOut(session);
      return;
    }
    // Signs out even while the database is away and the key cannot be withdrawn.
    try {
      keys.withdraw(access.key());
    } finally {
      signedIn.forEach((other, otherAccess) -> {
        if (access.key().equals(otherAccess.key())) {
          tellSignedOut(other);
        }
      });
    }
  }

  private void tellSignedOut(WebSocketSession session) {
    dismiss(session);
    participants.reply(session, new SiteAdminSignedOut());
  }

  /** Signs out every device on which the account uses the admin area. */
  void endAccessOf(UUID account) {
    keys.withdrawAllOf(account);
    signedIn.forEach((session, access) -> {
      if (account.equals(access.admin().account())) {
        tellSignedOut(session);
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
      signedIn.forEach((session, access) ->
          participants.reply(session, RoomProjection.overviewOf(all, access.admin().username())));
    } catch (RuntimeException failure) {
      LOG.error("The overview for site admins could not be sent", failure);
    }
  }

  @Override
  public void close() {
    overviewSender.shutdownNow();
  }
}
