package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public interface AccountStore {

  boolean addIfUsernameFree(Account account);

  Optional<Account> withUsername(String username);

  List<Account> all();

  void saveProfile(Account account);

  Account saveAvatar(UUID accountId, Avatar avatar);

  void savePassword(Account account);

  void saveStanding(Account account);

  boolean isSuperAdmin(UUID accountId);

  int count();

  void delete(UUID accountId);

  void addSignInKey(String signInKeyHash, UUID accountId, Instant expiresAt);

  /** The account signed in with the key, unless the key has expired by now. */
  Optional<Account> withSignInKey(String signInKeyHash, Instant now);

  void renewSignInKey(String signInKeyHash, Instant expiresAt);

  void deleteExpiredSignInKeys(Instant now);

  void deleteSignInKey(String signInKeyHash);

  List<String> deleteSignInKeysOf(UUID accountId, @Nullable String keptSignInKeyHash);
}
