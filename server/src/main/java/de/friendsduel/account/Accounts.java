package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import java.time.Clock;
import java.util.List;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class Accounts {

  private static final int BCRYPT_COST = 10;

  private final AccountStore store;
  private final AccountSignInGuard guard;
  private final PasswordEncoder encoder;
  private final Clock clock;
  private final String hashOfNoAccount;

  @Autowired
  Accounts(AccountStore store, AccountSignInGuard guard, Clock clock) {
    this(store, guard, new BCryptPasswordEncoder(BCRYPT_COST), clock);
  }

  Accounts(AccountStore store, AccountSignInGuard guard, PasswordEncoder encoder, Clock clock) {
    this.store = store;
    this.guard = guard;
    this.encoder = encoder;
    this.clock = clock;
    this.hashOfNoAccount = encoder.encode("password of no account");
  }

  public Account register(String username, String password) {
    Account account = Account.registered(username, password, encoder, clock.instant());
    if (!store.addIfUsernameFree(account)) {
      throw new RejectionException("Dieser Benutzername ist schon vergeben.");
    }
    return account;
  }

  public Account signIn(String origin, String username, String password) {
    guard.requireNotLocked(origin);
    Optional<Account> account = store.withUsername(Account.withoutSpacesAround(username));
    // Without an account a password is checked all the same, so that the time taken for the answer
    // does not tell whether the username exists.
    String hash = account.map(Account::passwordHash).orElse(hashOfNoAccount);
    if (!encoder.matches(password, hash) || account.isEmpty()) {
      guard.failed(origin);
      throw new RejectionException("Benutzername oder Passwort stimmt nicht.");
    }
    guard.succeeded(origin);
    return account.get();
  }

  public List<Account> all() {
    return store.all();
  }

  public Account saveProfile(Account account, String nickname, @Nullable Avatar avatar) {
    if (avatar != null && avatar.isRobot()) {
      throw new RejectionException("Diese Figur gibt es so nicht.");
    }
    Account saved = account.withProfile(new Nickname(nickname), avatar);
    store.saveProfile(saved);
    return saved;
  }

  public Account changePassword(Account account, String currentPassword, String newPassword) {
    requirePassword(account, currentPassword, "Das bisherige Passwort stimmt nicht.");
    Account changed = account.withPassword(newPassword, encoder);
    store.savePassword(changed);
    return changed;
  }

  public Account resetPassword(String username, String newPassword) {
    Account reset = withUsername(username).withPassword(newPassword, encoder);
    store.savePassword(reset);
    return reset;
  }

  public Account withUsername(String username) {
    return store
        .withUsername(username)
        .orElseThrow(() -> new RejectionException("Dieses Konto gibt es nicht."));
  }

  public void requirePassword(Account account, String password) {
    requirePassword(account, password, "Das Passwort stimmt nicht.");
  }

  private void requirePassword(Account account, String password, String rejection) {
    if (!encoder.matches(password, account.passwordHash())) {
      throw new RejectionException(rejection);
    }
  }

  public void delete(Account account) {
    store.delete(account.id());
  }

  public Account saveAvatar(Account account, Avatar avatar) {
    return store.saveAvatar(account.id(), avatar);
  }
}
