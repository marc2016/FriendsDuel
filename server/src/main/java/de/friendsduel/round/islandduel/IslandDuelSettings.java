package de.friendsduel.round.islandduel;

import de.friendsduel.room.RejectionException;

/**
 * The settings of one island duel entry.
 *
 * @param rounds after so many rounds the duel is over at the latest
 * @param pointsToWin the victory points with which a team wins earlier
 * @param secondsToBuild how long the teams build in each round
 * @param points for the team that wins, for both when it is a draw
 */
public record IslandDuelSettings(int rounds, int pointsToWin, int secondsToBuild, int points) {

  public IslandDuelSettings {
    if (rounds < 4 || rounds > 25) {
      throw new RejectionException("Es müssen zwischen 4 und 25 Runden sein.");
    }
    if (pointsToWin < 5 || pointsToWin > 20) {
      throw new RejectionException("Das Ziel muss zwischen 5 und 20 Siegpunkten liegen.");
    }
    if (secondsToBuild < 15 || secondsToBuild > 120) {
      throw new RejectionException("Die Bauzeit muss zwischen 15 und 120 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}
