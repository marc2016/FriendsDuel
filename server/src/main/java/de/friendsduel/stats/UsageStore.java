package de.friendsduel.stats;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Keeps counts only: no nicknames, accounts or room codes. */
public interface UsageStore {

  void addRoom(UUID room, Instant openedAt, int players);

  /** Notes how many people have a seat in the room now; only the most ever is kept. */
  void notePlayers(UUID room, int players);

  void addGame(UUID evening, int roundIndex, String game, Instant startedAt);

  /** Notes how a started game ended; the first end counts. */
  void endGame(UUID evening, int roundIndex, GameEnd end);

  Optional<LocalDate> firstDay(ZoneId zone);

  /** The days from the first one on that have rooms, the oldest first. */
  List<UsageDay> daysFrom(LocalDate first, ZoneId zone);

  /** The games started since the first day that have ended, the most frequent first. */
  List<GameUsage> gamesFrom(LocalDate first, ZoneId zone);
}
