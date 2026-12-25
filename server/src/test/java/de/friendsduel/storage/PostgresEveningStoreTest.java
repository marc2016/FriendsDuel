package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.TestDatabase;
import de.friendsduel.account.Account;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.stats.EveningPlayer;
import de.friendsduel.stats.FinishedEvening;
import de.friendsduel.stats.LeaderboardEntry;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

class PostgresEveningStoreTest {

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final PostgresAccountStore accounts =
      new PostgresAccountStore(jdbc, JsonMapper.builder().build());
  private final PostgresEveningStore store = new PostgresEveningStore(jdbc);

  @Test
  void anAddedEveningComesBackWithEverySeatForEachAccountThatTookPart() {
    Account marc = registered("marc_l");
    Account anna = registered("anna");
    FinishedEvening evening =
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            Instant.parse("2026-12-05T21:30:00Z"),
            Map.of(Team.RED, 120, Team.BLUE, 90),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname("Marc"), Team.RED, marc.id()),
                new EveningPlayer(new Nickname("Ben"), Team.BLUE, null),
                new EveningPlayer(new Nickname("Anna"), Team.RED, anna.id()),
                new EveningPlayer(new Nickname("Clara"), Team.BLUE, null)));

    store.add(evening);

    assertThat(store.historyOf(marc.id())).containsExactly(evening);
    assertThat(store.historyOf(anna.id())).containsExactly(evening);
  }

  @Test
  void anEveningAddedASecondTimeIsKeptOnceAsItWasAddedFirst() {
    Account marc = registered("marc_l");
    FinishedEvening evening = eveningOf(marc, Instant.parse("2026-12-05T21:30:00Z"));
    store.add(evening);

    store.add(
        new FinishedEvening(
            evening.id(),
            "FGHJK",
            Instant.parse("2026-12-06T21:30:00Z"),
            Map.of(Team.RED, 0, Team.BLUE, 0),
            null,
            List.of(new EveningPlayer(new Nickname("Marc"), Team.BLUE, marc.id()))));

    assertThat(store.historyOf(marc.id())).containsExactly(evening);
  }

  @Test
  void aSeatOfAnAccountThatNoLongerExistsIsWrittenAsAGuestAndTheEveningStillCounts() {
    Account marc = registered("marc_l");
    UUID deletedMeanwhile = UUID.randomUUID();
    FinishedEvening evening =
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            Instant.parse("2026-12-05T21:30:00Z"),
            Map.of(Team.RED, 30, Team.BLUE, 20),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname("Marc"), Team.RED, marc.id()),
                new EveningPlayer(new Nickname("Anna"), Team.BLUE, deletedMeanwhile)));

    store.add(evening);

    assertThat(store.historyOf(marc.id()).getFirst().players())
        .containsExactly(
            new EveningPlayer(new Nickname("Marc"), Team.RED, marc.id()),
            new EveningPlayer(new Nickname("Anna"), Team.BLUE, null));
  }

  @Test
  void theHistoryOfAnAccountShowsTheNewestEveningFirst() {
    Account marc = registered("marc_l");
    FinishedEvening third = eveningOf(marc, Instant.parse("2026-12-03T21:30:00Z"));
    FinishedEvening fifth = eveningOf(marc, Instant.parse("2026-12-05T21:30:00Z"));
    FinishedEvening first = eveningOf(marc, Instant.parse("2026-12-01T21:30:00Z"));
    store.add(third);
    store.add(fifth);
    store.add(first);

    assertThat(store.historyOf(marc.id())).containsExactly(fifth, third, first);
  }

  @Test
  void aDeletedAccountLeavesItsSeatsInTheEveningsOfTheOthersWithTheNicknameOfThatEvening() {
    Account marc = registered("marc_l");
    Account anna = registered("anna");
    store.add(
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            Instant.parse("2026-12-05T21:30:00Z"),
            Map.of(Team.RED, 30, Team.BLUE, 20),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname("Marc"), Team.RED, marc.id()),
                new EveningPlayer(new Nickname("Anna"), Team.RED, anna.id()))));

    jdbc.sql("DELETE FROM accounts WHERE id = ?").param(anna.id()).update();

    assertThat(store.historyOf(marc.id()).getFirst().players())
        .containsExactly(
            new EveningPlayer(new Nickname("Marc"), Team.RED, marc.id()),
            new EveningPlayer(new Nickname("Anna"), Team.RED, null));
    assertThat(store.historyOf(anna.id())).isEmpty();
    assertThat(store.leaderboard())
        .extracting(entry -> entry.nickname().value())
        .containsExactly("marc_l");
  }

  @Test
  void theLeaderboardRanksByEveningsWonThenByWinRateThenByEveningsPlayed() {
    playedEvenings(registered("anna"), 5, 8);
    playedEvenings(registered("ben"), 5, 10);
    playedEvenings(registered("clara"), 6, 12);

    assertThat(store.leaderboard())
        .containsExactly(
            new LeaderboardEntry(1, new Nickname("clara"), 6, 12),
            new LeaderboardEntry(2, new Nickname("anna"), 5, 8),
            new LeaderboardEntry(3, new Nickname("ben"), 5, 10));
  }

  @Test
  void accountsEqualInEveningsWonWinRateAndEveningsPlayedShareAPlaceAndTheNextOneSkipsIt() {
    playedEvenings(registered("anna"), 3, 6);
    playedEvenings(registered("ben"), 3, 6);
    playedEvenings(registered("clara"), 2, 6);
    registered("dora");

    assertThat(store.leaderboard())
        .extracting(LeaderboardEntry::place, entry -> entry.nickname().value())
        .containsExactly(tuple(1, "anna"), tuple(1, "ben"), tuple(3, "clara"));
  }

  @Test
  void theEveningsPerAccountCountOnlyAccountsWithEveningsAndNoGuests() {
    Account marc = registered("marc_l");
    Account anna = registered("anna");
    registered("dora");
    playedEvenings(marc, 1, 3);
    store.add(
        new FinishedEvening(
            UUID.randomUUID(),
            "ABCDE",
            Instant.parse("2026-12-05T21:30:00Z"),
            Map.of(Team.RED, 30, Team.BLUE, 20),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname("Anna"), Team.RED, anna.id()),
                new EveningPlayer(new Nickname("Ben"), Team.BLUE, null))));

    assertThat(store.eveningsPerAccount()).isEqualTo(Map.of(marc.id(), 3, anna.id(), 1));
  }

  private void playedEvenings(Account account, int won, int played) {
    for (int evening = 0; evening < played; evening++) {
      store.add(
          new FinishedEvening(
              UUID.randomUUID(),
              "ABCDE",
              Instant.parse("2026-12-05T21:30:00Z"),
              Map.of(Team.RED, 30, Team.BLUE, 20),
              Team.RED,
              List.of(
                  new EveningPlayer(
                      account.nickname(), evening < won ? Team.RED : Team.BLUE, account.id()))));
    }
  }

  private static FinishedEvening eveningOf(Account account, Instant finishedAt) {
    return new FinishedEvening(
        UUID.randomUUID(),
        "ABCDE",
        finishedAt,
        Map.of(Team.RED, 30, Team.BLUE, 20),
        Team.RED,
        List.of(
            new EveningPlayer(new Nickname("Marc"), Team.RED, account.id()),
            new EveningPlayer(new Nickname("Ben"), Team.BLUE, null)));
  }

  private Account registered(String username) {
    var account =
        new Account(
            UUID.randomUUID(),
            username,
            new Nickname(username),
            null,
            "$2a$10$abcdefghijklmnopqrstuuSomeHashOfThePasswordxxxxxxxxxxx",
            Instant.parse("2026-12-01T20:00:00Z"),
            false,
            false);
    accounts.addIfUsernameFree(account);
    return account;
  }
}
