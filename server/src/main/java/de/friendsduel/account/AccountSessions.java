package de.friendsduel.account;

import de.friendsduel.room.RejectionException;
import de.friendsduel.signin.KeyHash;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

@Component
public class AccountSessions {

  private static final int SIGN_IN_KEY_BYTES = 32;

  /** Who does not come back for this long has to sign in again; each return starts it anew. */
  private static final Duration KEPT_SIGNED_IN = Duration.ofDays(90);

  private final AccountStore store;
  private final Clock clock;
  private final SecureRandom random = new SecureRandom();
  private final Map<WebSocketSession, String> signInKeyHashes = new HashMap<>();

  AccountSessions(AccountStore store, Clock clock) {
    this.store = store;
    this.clock = clock;
  }

  public record SignInGranted(String signInKey, Set<WebSocketSession> signedOutElsewhere) {}

  public synchronized SignInGranted signIn(WebSocketSession connection, Account account) {
    Set<WebSocketSession> signedOutElsewhere = signOut(connection);
    String signInKey = newSignInKey();
    String hash = KeyHash.of(signInKey);
    store.deleteExpiredSignInKeys(clock.instant());
    store.addSignInKey(hash, account.id(), clock.instant().plus(KEPT_SIGNED_IN));
    signInKeyHashes.put(connection, hash);
    return new SignInGranted(signInKey, signedOutElsewhere);
  }

  public synchronized Optional<Account> resume(WebSocketSession connection, String signInKey) {
    if (signInKey == null) {
      return Optional.empty();
    }
    String hash = KeyHash.of(signInKey);
    Optional<Account> account = withSignInKey(hash);
    account.ifPresent(signedIn -> {
      store.renewSignInKey(hash, clock.instant().plus(KEPT_SIGNED_IN));
      signInKeyHashes.put(connection, hash);
    });
    return account;
  }

  public synchronized Optional<Account> signedInAccount(WebSocketSession connection) {
    return Optional.ofNullable(signInKeyHashes.get(connection)).flatMap(this::withSignInKey);
  }

  private Optional<Account> withSignInKey(String hash) {
    return store.withSignInKey(hash, clock.instant()).filter(account -> !account.blocked());
  }

  public Account requireSignedIn(WebSocketSession connection) {
    return signedInAccount(connection)
        .orElseThrow(() -> new RejectionException("Dafür musst du angemeldet sein."));
  }

  public synchronized Set<WebSocketSession> signOut(WebSocketSession connection) {
    String hash = signInKeyHashes.get(connection);
    if (hash == null) {
      return Set.of();
    }
    return withdrawFromEveryConnection(hash).stream()
        .filter(signedOut -> !signedOut.equals(connection))
        .collect(Collectors.toUnmodifiableSet());
  }

  public synchronized Set<WebSocketSession> signOutEverywhereElse(
      WebSocketSession connection, UUID account) {
    return unbindConnectionsUsing(
        store.deleteSignInKeysOf(account, signInKeyHashes.get(connection)));
  }

  public synchronized Set<WebSocketSession> signOutEverywhere(UUID account) {
    return unbindConnectionsUsing(store.deleteSignInKeysOf(account, null));
  }

  private Set<WebSocketSession> withdrawFromEveryConnection(String signInKeyHash) {
    store.deleteSignInKey(signInKeyHash);
    return unbindConnectionsUsing(List.of(signInKeyHash));
  }

  private Set<WebSocketSession> unbindConnectionsUsing(Collection<String> signInKeyHashes) {
    Set<WebSocketSession> usingTheKeys =
        this.signInKeyHashes.entrySet().stream()
            .filter(binding -> signInKeyHashes.contains(binding.getValue()))
            .map(Map.Entry::getKey)
            .collect(Collectors.toUnmodifiableSet());
    this.signInKeyHashes.keySet().removeAll(usingTheKeys);
    return usingTheKeys;
  }

  public synchronized void forget(WebSocketSession connection) {
    signInKeyHashes.remove(connection);
  }

  private String newSignInKey() {
    var bytes = new byte[SIGN_IN_KEY_BYTES];
    random.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }
}
