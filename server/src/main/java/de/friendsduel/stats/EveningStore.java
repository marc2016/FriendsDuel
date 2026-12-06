package de.friendsduel.stats;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface EveningStore {

  void add(FinishedEvening evening);

  List<FinishedEvening> historyOf(UUID account);

  List<LeaderboardEntry> leaderboard();

  Map<UUID, Integer> eveningsPerAccount();
}
