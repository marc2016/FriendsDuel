package de.friendsduel.account;

import java.util.Optional;
import java.util.UUID;

public interface AccountStore {

  boolean addIfUsernameFree(Account account);

  Optional<Account> withUsername(String username);

  void addSignInKey(String signInKeyHash, UUID accountId);

  Optional<Account> withSignInKey(String signInKeyHash);

  void deleteSignInKey(String signInKeyHash);
}
