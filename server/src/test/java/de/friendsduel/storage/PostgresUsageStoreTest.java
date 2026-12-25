package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.stats.GameEnd;
import de.friendsduel.stats.GameUsage;
import de.friendsduel.stats.UsageDay;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresUsageStoreTest {

  private static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
  private static final LocalDate SATURDAY = LocalDate.of(2026, 11, 28);
  private static final LocalDate SUNDAY = SATURDAY.plusDays(1);

  private final PostgresUsageStore store =
      new PostgresUsageStore(JdbcClient.create(TestDatabase.createFresh().migratedDataSource()));

  @Test
  void roomsCountOnTheDayTheyWereOpenedInTheGivenZone() {
    assertThat(store.firstDay(BERLIN)).isEmpty();
    openedAt("2026-11-27T22:59:00Z", 5);
    openedAt("2026-11-27T23:00:00Z", 2);
    openedAt("2026-11-28T22:59:00Z", 3);
    openedAt("2026-11-28T23:00:00Z", 4);

    assertThat(store.daysFrom(SATURDAY, BERLIN))
        .containsExactly(new UsageDay(SATURDAY, 2, 5), new UsageDay(SUNDAY, 1, 4));
    assertThat(store.firstDay(BERLIN)).contains(SATURDAY.minusDays(1));
  }

  @Test
  void onlyTheMostPeopleEverInARoomAreKept() {
    UUID room = openedAt("2026-11-28T20:00:00Z", 1);

    store.notePlayers(room, 4);
    store.notePlayers(room, 3);

    assertThat(store.daysFrom(SATURDAY, BERLIN)).containsExactly(new UsageDay(SATURDAY, 1, 4));
  }

  @Test
  void gamesCountByTheirFirstEndAndNotWhileTheyAreRunning() {
    ended("taboo", "2026-11-28T20:00:00Z", GameEnd.SKIPPED);
    ended("bluff", "2026-11-28T20:00:00Z", GameEnd.FINISHED);
    UUID evening = ended("bluff", "2026-11-28T20:00:00Z", GameEnd.ABANDONED);
    store.endGame(evening, 0, GameEnd.FINISHED);
    ended("bluff", "2026-11-26T20:00:00Z", GameEnd.FINISHED);
    store.addGame(UUID.randomUUID(), 0, "taboo", Instant.parse("2026-11-28T20:00:00Z"));

    assertThat(store.gamesFrom(SATURDAY, BERLIN))
        .containsExactly(new GameUsage("bluff", 1, 0, 1), new GameUsage("taboo", 0, 1, 0));
  }

  private UUID openedAt(String moment, int players) {
    UUID room = UUID.randomUUID();
    store.addRoom(room, Instant.parse(moment), players);
    return room;
  }

  private UUID ended(String game, String startedAt, GameEnd end) {
    UUID evening = UUID.randomUUID();
    store.addGame(evening, 0, game, Instant.parse(startedAt));
    store.endGame(evening, 0, end);
    return evening;
  }
}
