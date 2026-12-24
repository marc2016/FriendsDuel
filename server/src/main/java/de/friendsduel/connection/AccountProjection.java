package de.friendsduel.connection;

import de.friendsduel.account.Account;
import de.friendsduel.protocol.AccountOverview;
import de.friendsduel.protocol.AccountSummaryView;
import java.util.List;
import java.util.Map;
import java.util.UUID;

final class AccountProjection {

  private AccountProjection() {}

  static AccountOverview overviewOf(List<Account> accounts, Map<UUID, Integer> eveningsPerAccount) {
    return new AccountOverview(
        accounts.stream()
            .map(account ->
                new AccountSummaryView(
                    account.username(),
                    account.nickname().value(),
                    account.registeredAt().toEpochMilli(),
                    eveningsPerAccount.getOrDefault(account.id(), 0),
                    account.superAdmin(),
                    account.blocked()))
            .toList());
  }
}
