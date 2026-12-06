package de.friendsduel.stats;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

class InMemoryEveningStore implements EveningStore {

  private final List<FinishedEvening> added = new ArrayList<>();

  @Override
  public void add(FinishedEvening evening) {
    added.add(evening);
  }

  @Override
  public List<FinishedEvening> historyOf(UUID account) {
    throw new UnsupportedOperationException();
  }

  @Override
  public List<LeaderboardEntry> leaderboard() {
    throw new UnsupportedOperationException();
  }

  @Override
  public Map<UUID, Integer> eveningsPerAccount() {
    throw new UnsupportedOperationException();
  }

  List<FinishedEvening> added() {
    return added;
  }
}
