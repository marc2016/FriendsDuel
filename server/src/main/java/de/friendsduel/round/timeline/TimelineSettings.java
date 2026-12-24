package de.friendsduel.round.timeline;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * @param cards how many cards the teams place in turn, an even number so that both get as many
 * @param points for a card placed right, twice as many in the second half of the cards
 * @param stealPoints for a card the other team steals, doubled likewise
 */
public record TimelineSettings(
    int cards,
    @Nullable String pack,
    @Nullable String packName,
    int secondsToPlace,
    int secondsToSteal,
    int points,
    int stealPoints) {

  public TimelineSettings {
    if (cards < 4 || cards > 12 || cards % 2 != 0) {
      throw new RejectionException("Die Zahl der Karten muss gerade sein und von 4 bis 12 gehen.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (secondsToPlace < 10 || secondsToPlace > 120) {
      throw new RejectionException(
          "Die Zeit zum Einordnen muss zwischen 10 und 120 Sekunden liegen.");
    }
    if (secondsToSteal < 5 || secondsToSteal > 60) {
      throw new RejectionException("Die Zeit zum Klauen muss zwischen 5 und 60 Sekunden liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Karte müssen zwischen 1 und 100 liegen.");
    }
    if (stealPoints < 1 || stealPoints > 100) {
      throw new RejectionException("Die Punkte fürs Klauen müssen zwischen 1 und 100 liegen.");
    }
  }
}
