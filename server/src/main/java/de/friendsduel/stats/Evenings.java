package de.friendsduel.stats;

import de.friendsduel.room.Player;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomListener;
import de.friendsduel.room.RoomPhase;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class Evenings implements RoomListener {

  private static final Logger LOG = LoggerFactory.getLogger(Evenings.class);

  private final EveningStore store;
  private final Clock clock;

  Evenings(EveningStore store, Clock clock) {
    this.store = store;
    this.clock = clock;
  }

  @Override
  public void changing(Room before, Room after) {
    if (reachesTheResult(before, after) && after.match().evening() != null) {
      record(finished(after));
    }
  }

  // The game goes before the statistics: an evening that cannot be recorded does not count.
  private void record(FinishedEvening evening) {
    try {
      store.add(evening);
    } catch (RuntimeException failure) {
      LOG.error("An evening could not be recorded", failure);
    }
  }

  public List<FinishedEvening> historyOf(UUID account) {
    return store.historyOf(account);
  }

  public List<LeaderboardEntry> leaderboard() {
    return store.leaderboard();
  }

  public Map<UUID, Integer> eveningsPerAccount() {
    return store.eveningsPerAccount();
  }

  private static boolean reachesTheResult(Room before, Room after) {
    return before.phase() != RoomPhase.RESULT && after.phase() == RoomPhase.RESULT;
  }

  private FinishedEvening finished(Room room) {
    return new FinishedEvening(
        room.match().evening(),
        room.code(),
        clock.instant(),
        room.match().scores(),
        room.winner().orElse(null),
        // Bots get points in the room but count for no player's leaderboard or history.
        room.players().stream()
            .filter(Player::isHuman)
            .map(player -> new EveningPlayer(player.nickname(), player.team(), player.account()))
            .toList());
  }
}
