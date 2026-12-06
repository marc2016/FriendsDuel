package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import java.util.Optional;
import java.util.UUID;

public interface AccountStore {

  boolean addIfUsernameFree(Account account);

  Optional<Account> withUsername(String username);

  void saveProfile(Account account);

  Account saveAvatar(UUID accountId, Avatar avatar);

  void addSignInKey(String signInKeyHash, UUID accountId);

  Optional<Account> withSignInKey(String signInKeyHash);

  void deleteSignInKey(String signInKeyHash);
}
