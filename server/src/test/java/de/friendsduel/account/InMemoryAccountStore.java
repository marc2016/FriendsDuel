package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.jspecify.annotations.Nullable;

public final class InMemoryAccountStore implements AccountStore {

  private final Map<UUID, Account> accounts = new ConcurrentHashMap<>();
  private final Map<String, UUID> accountIdsBySignInKeyHash = new ConcurrentHashMap<>();
  private final Map<String, Instant> expiryBySignInKeyHash = new ConcurrentHashMap<>();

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
  public List<Account> all() {
    return accounts.values().stream()
        .sorted(Comparator.comparing(account -> account.username().toLowerCase(Locale.ROOT)))
        .toList();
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
  public void savePassword(Account account) {
    accounts.put(account.id(), account);
  }

  @Override
  public void saveStanding(Account account) {
    accounts.put(account.id(), account);
  }

  @Override
  public boolean isSuperAdmin(UUID accountId) {
    Account account = accounts.get(accountId);
    return account != null && account.superAdmin() && !account.blocked();
  }

  @Override
  public int count() {
    return accounts.size();
  }

  @Override
  public void delete(UUID accountId) {
    accounts.remove(accountId);
    accountIdsBySignInKeyHash.values().removeIf(accountId::equals);
  }

  @Override
  public void addSignInKey(String signInKeyHash, UUID accountId, Instant expiresAt) {
    renewSignInKey(signInKeyHash, expiresAt);
    accountIdsBySignInKeyHash.put(signInKeyHash, accountId);
  }

  @Override
  public Optional<Account> withSignInKey(String signInKeyHash, Instant now) {
    return Optional.ofNullable(accountIdsBySignInKeyHash.get(signInKeyHash))
        .filter(accountId -> expiryBySignInKeyHash.get(signInKeyHash).isAfter(now))
        .map(accounts::get);
  }

  @Override
  public void renewSignInKey(String signInKeyHash, Instant expiresAt) {
    expiryBySignInKeyHash.put(signInKeyHash, expiresAt);
  }

  @Override
  public void deleteExpiredSignInKeys(Instant now) {
    expiryBySignInKeyHash.forEach((hash, expiresAt) -> {
      if (!expiresAt.isAfter(now)) {
        accountIdsBySignInKeyHash.remove(hash);
      }
    });
  }

  @Override
  public void deleteSignInKey(String signInKeyHash) {
    accountIdsBySignInKeyHash.remove(signInKeyHash);
  }

  @Override
  public synchronized List<String> deleteSignInKeysOf(
      UUID accountId, @Nullable String keptSignInKeyHash) {
    List<String> deleted =
        accountIdsBySignInKeyHash.entrySet().stream()
            .filter(binding -> binding.getValue().equals(accountId))
            .map(Map.Entry::getKey)
            .filter(signInKeyHash -> !signInKeyHash.equals(keptSignInKeyHash))
            .toList();
    accountIdsBySignInKeyHash.keySet().removeAll(deleted);
    return deleted;
  }
}
