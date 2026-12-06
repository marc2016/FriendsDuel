package de.friendsduel.stats;

import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public record FinishedEvening(
    UUID id,
    String roomCode,
    Instant finishedAt,
    Map<Team, Integer> scores,
    @Nullable Team winner,
    List<EveningPlayer> players) {

  public Team teamOf(UUID account) {
    return players.stream()
        .filter(player -> account.equals(player.account()))
        .map(EveningPlayer::team)
        .findFirst()
        .orElseThrow();
  }

  boolean isWonBy(UUID account) {
    return teamOf(account) == winner;
  }

  public Outcome outcomeFor(UUID account) {
    if (winner == null) {
      return Outcome.DRAW;
    }
    return isWonBy(account) ? Outcome.WON : Outcome.LOST;
  }
}
