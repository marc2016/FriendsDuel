package de.friendsduel.round.taprace;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

/**
 * One lane of a heat. Alone it belongs to a player and has one leg; in the relay it belongs to a
 * team, and {@code runners} names who runs each leg.
 *
 * @param owner the player's nickname, or the team's id in the relay
 * @param finishedAt when the server counted the last tap needed, empty before
 * @param bucket the bucket of the current runner
 */
record Lane(
    String owner,
    Team team,
    int taps,
    @Nullable Instant finishedAt,
    List<Nickname> runners,
    Bucket bucket) {

  int legs() {
    return Math.max(1, runners.size());
  }

  /** Where leg {@code k} ends, counted from 1; the last leg ends at the finish. */
  int legEnd(int k) {
    return TapRaceRules.DISTANCE * k / legs();
  }

  int legLength() {
    return TapRaceRules.DISTANCE / legs();
  }

  /** The leg being run, counted from 0. */
  int leg() {
    int leg = 0;
    while (leg < legs() - 1 && taps >= legEnd(leg + 1)) {
      leg++;
    }
    return leg;
  }

  boolean finished() {
    return finishedAt != null;
  }

  Optional<Nickname> runner() {
    return runners.isEmpty() || finished() ? Optional.empty() : Optional.of(runners.get(leg()));
  }

  Optional<Nickname> nextRunner() {
    int next = leg() + 1;
    return finished() || next >= runners.size() ? Optional.empty() : Optional.of(runners.get(next));
  }

  Lane with(int newTaps, @Nullable Instant newFinishedAt, List<Nickname> newRunners, Bucket b) {
    return new Lane(owner, team, newTaps, newFinishedAt, newRunners, b);
  }
}
