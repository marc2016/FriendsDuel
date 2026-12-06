package de.friendsduel.stats;

import java.util.List;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public record Tally(int won, int played) {

  public static Tally of(UUID account, List<FinishedEvening> history) {
    return new Tally(
        (int) history.stream().filter(evening -> evening.isWonBy(account)).count(), history.size());
  }

  public @Nullable Integer winRate() {
    return played == 0 ? null : Math.round(100f * won / played);
  }
}
