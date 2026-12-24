package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Team;
import java.util.Map;

/**
 * What a finished half brought.
 *
 * @param left what was left of the station, in percent
 */
public record StationResult(Team defenders, int left, Map<Team, Integer> points) {

  static StationResult of(Team defenders, int left, int points) {
    int forDefenders = Math.round(points * left / 100f);
    return new StationResult(
        defenders,
        left,
        Map.of(
            defenders, forDefenders, AlienAlarmRules.otherThan(defenders), points - forDefenders));
  }
}
