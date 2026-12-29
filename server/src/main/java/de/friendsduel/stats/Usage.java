package de.friendsduel.stats;

import de.friendsduel.room.Match;
import de.friendsduel.room.Player;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomListener;
import de.friendsduel.room.RoomPhase;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Counts rooms, players and games for the statistics of the site admin. */
@Component
public class Usage implements RoomListener {

  private static final Logger LOG = LoggerFactory.getLogger(Usage.class);
  private static final Set<Integer> PERIODS = Set.of(7, 30, 90);
  // The players sit in Germany, wherever the server runs: an evening belongs to their day.
  private static final ZoneId ZONE = ZoneId.of("Europe/Berlin");

  private final UsageStore store;
  private final Clock clock;

  Usage(UsageStore store, Clock clock) {
    this.store = store;
    this.clock = clock;
  }

  @Override
  public void opened(Room room) {
    recording(() -> store.addRoom(idOf(room), room.openedAt(), peopleIn(room)));
  }

  @Override
  public void changing(Room before, Room after) {
    if (peopleIn(after) > peopleIn(before)) {
      recording(() -> store.notePlayers(idOf(after), peopleIn(after)));
    }
    if (before.phase() == RoomPhase.ROUND && isAnotherEvening(before.match(), after.match())) {
      // The room admin changed to another game in the middle of this one.
      end(before.match(), GameEnd.SKIPPED);
      return;
    }
    boolean starts = startsAGame(before.match(), after.match());
    if (starts) {
      Match match = after.match();
      String game = after.entryOfRound(match.roundIndex()).roundType();
      recording(() -> store.addGame(match.evening(), match.roundIndex(), game, clock.instant()));
    }
    if ((starts || before.phase() == RoomPhase.ROUND) && after.phase() != RoomPhase.ROUND) {
      end(after.match(), after.match().roundSkipped() ? GameEnd.SKIPPED : GameEnd.FINISHED);
    }
  }

  @Override
  public void deleted(Room room) {
    if (room.phase() == RoomPhase.ROUND) {
      end(room.match(), GameEnd.ABANDONED);
    }
  }

  public UsageStatistics ofTheLastDays(int days) {
    if (!PERIODS.contains(days)) {
      throw new RejectionException("Diesen Zeitraum gibt es nicht.");
    }
    LocalDate today = LocalDate.ofInstant(clock.instant(), ZONE);
    LocalDate first = today.minusDays(days - 1L);
    Map<LocalDate, UsageDay> counted =
        store.daysFrom(first, ZONE).stream()
            .collect(Collectors.toMap(UsageDay::day, Function.identity()));
    List<UsageDay> everyDay =
        first
            .datesUntil(today.plusDays(1))
            .map(day -> counted.getOrDefault(day, new UsageDay(day, 0, 0)))
            .toList();
    return new UsageStatistics(store.firstDay(ZONE), everyDay, store.gamesFrom(first, ZONE));
  }

  // Evenings started before there were accounts have no id and are not counted.
  private void end(Match match, GameEnd end) {
    if (match.evening() != null) {
      recording(() -> store.endGame(match.evening(), match.roundIndex(), end));
    }
  }

  private static boolean isAnotherEvening(Match before, @Nullable Match after) {
    return after != null && !Objects.equals(before.evening(), after.evening());
  }

  private static boolean startsAGame(@Nullable Match before, @Nullable Match after) {
    return after != null
        && after.evening() != null
        && after.round() != null
        && (before == null || before.roundIndex() != after.roundIndex());
  }

  // Codes are given out again once a room is gone, so the moment of opening is part of the id.
  private static UUID idOf(Room room) {
    return UUID.nameUUIDFromBytes(
        (room.code() + "/" + room.openedAt()).getBytes(StandardCharsets.UTF_8));
  }

  private static int peopleIn(Room room) {
    return (int) room.players().stream().filter(Player::isHuman).count();
  }

  // The game goes before the statistics: what cannot be recorded does not count.
  private static void recording(Runnable entry) {
    try {
      entry.run();
    } catch (RuntimeException failure) {
      LOG.error("The usage of the server could not be recorded", failure);
    }
  }
}
