package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import java.time.Instant;

/**
 * What a player has bought so far. A bot plans its next move from it: it spends only its own share
 * of the team coins, and it takes turns between building and sending a wave.
 *
 * @param spent all coins spent
 * @param built how many cannons and barriers
 * @param sentSinceBuilding how many monsters since the last cannon or barrier
 * @param lastAt when the last purchase was made, in round time
 */
record Purchases(Nickname player, int spent, int built, int sentSinceBuilding, Instant lastAt) {

  static Purchases none(Nickname player, Instant start) {
    return new Purchases(player, 0, 0, 0, start);
  }

  Purchases with(Move move, Instant at) {
    return switch (move) {
      case Move.Build build ->
          new Purchases(player, spent + build.kind().price(), built + 1, 0, at);
      case Move.Send send ->
          new Purchases(
              player, spent + TowerDefenseRules.MONSTER_PRICE, built, sentSinceBuilding + 1, at);
    };
  }
}
