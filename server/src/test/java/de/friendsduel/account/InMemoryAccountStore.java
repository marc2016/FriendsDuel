package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class InMemoryAccountStore implements AccountStore {

  private final Map<UUID, Account> accounts = new ConcurrentHashMap<>();
  private final Map<String, UUID> accountIdsBySignInKeyHash = new ConcurrentHashMap<>();

  @Override
  public synchronized boolean addIfUsernameFree(Account account) {
    if (withUsername(account.username()).isPresent()) {
      return false;
    }
    accounts.put(account.id(), account);
    return true;
  }

  @Override
  public Optional<Account> withUsername(String username) {
    return accounts.values().stream()
        .filter(account -> account.username().equalsIgnoreCase(username))
        .findFirst();
  }

  @Override
  public void saveProfile(Account account) {
    accounts.put(account.id(), account);
  }

  @Override
  public Account saveAvatar(UUID accountId, Avatar avatar) {
    return accounts.computeIfPresent(
        accountId, (id, account) -> account.withProfile(account.nickname(), avatar));
  }

  @Override
  public void addSignInKey(String signInKeyHash, UUID accountId) {
    accountIdsBySignInKeyHash.put(signInKeyHash, accountId);
  }

  @Override
  public Optional<Account> withSignInKey(String signInKeyHash) {
    return Optional.ofNullable(accountIdsBySignInKeyHash.get(signInKeyHash)).map(accounts::get);
  }

  @Override
  public void deleteSignInKey(String signInKeyHash) {
    accountIdsBySignInKeyHash.remove(signInKeyHash);
  }
}
