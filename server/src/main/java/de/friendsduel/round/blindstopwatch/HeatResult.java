package de.friendsduel.round.blindstopwatch;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * A scored heat: everyone of the round in the order of the ranking, the best, the winning teams and
 * their points.
 *
 * @param target the target of the heat in seconds
 */
record HeatResult(int target, List<Ranked> ranking, List<Team> winners, Map<Team, Integer> points) {

  /**
   * @param hundredths the stopped time in hundredths of a second, {@code null} for "kein Stopp"
   * @param deviation the stopped time minus the target in hundredths, {@code null} without a stop
   */
  record Ranked(
      Nickname player,
      Team team,
      @Nullable Integer hundredths,
      @Nullable Integer deviation,
      boolean best) {}
}
