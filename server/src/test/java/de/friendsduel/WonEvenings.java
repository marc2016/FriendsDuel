package de.friendsduel;

import de.friendsduel.account.Account;
import de.friendsduel.account.AccountStore;
import de.friendsduel.room.Team;
import de.friendsduel.stats.EveningPlayer;
import de.friendsduel.stats.EveningStore;
import de.friendsduel.stats.FinishedEvening;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

final class WonEvenings {

  private WonEvenings() {}

  static void playedEvenings(
      AccountStore accounts, EveningStore evenings, String username, int played) {
    Account account = accounts.withUsername(username).orElseThrow();
    for (int evening = 0; evening < played; evening++) {
      evenings.add(
          new FinishedEvening(
              UUID.randomUUID(),
              "ABCDE",
              Instant.parse("2026-12-05T21:30:00Z"),
              Map.of(Team.RED, 10, Team.BLUE, 0),
              Team.RED,
              List.of(new EveningPlayer(account.nickname(), Team.RED, account.id()))));
    }
  }
}
