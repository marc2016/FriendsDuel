package de.friendsduel.round.towerdefense;

import de.friendsduel.room.RejectionException;
import de.friendsduel.round.RoundInput;

/** A move of a player: build a cannon or a barrier on a place, or send a monster. */
sealed interface Move {

  record Build(TowerDefenseBuildingKind kind, int place) implements Move {}

  record Send() implements Move {}

  static Move of(RoundInput input) {
    String text = input.text() == null ? "" : input.text();
    return switch (text) {
      case "cannon" -> new Build(TowerDefenseBuildingKind.CANNON, placeOf(input));
      case "barrier" -> new Build(TowerDefenseBuildingKind.BARRIER, placeOf(input));
      case "monster" -> new Send();
      default -> throw new RejectionException("Diesen Spielzug gibt es nicht.");
    };
  }

  private static int placeOf(RoundInput input) {
    if (input.choice() == null) {
      throw new RejectionException("Diesen Platz gibt es nicht.");
    }
    return input.choice();
  }
}
