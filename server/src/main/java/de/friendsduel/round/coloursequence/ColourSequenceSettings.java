package de.friendsduel.round.coloursequence;

import de.friendsduel.room.RejectionException;

/**
 * The settings of a colour sequence entry: the length of the first pass, the longest pass, the
 * points for the win and whether the phones light up the sequence too.
 */
public record ColourSequenceSettings(
    int startLength, int maxLength, int points, boolean showOnPhones) {

  public ColourSequenceSettings {
    if (startLength < 2 || startLength > 6) {
      throw new RejectionException("Die Startlänge muss zwischen 2 und 6 liegen.");
    }
    if (maxLength < startLength || maxLength > 20) {
      throw new RejectionException("Die Höchstlänge muss zwischen der Startlänge und 20 liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte müssen zwischen 1 und 100 liegen.");
    }
  }
}
