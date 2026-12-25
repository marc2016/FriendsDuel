package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * Where a player wants to go. A device sends it as {@code steer 120 270}.
 *
 * @param tick from which tick on it counts, because the device is ahead of the server
 * @param angle in degrees from 0 to 359, clockwise from the right
 */
record Steering(int tick, int angle) {

  static Steering of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      if (words.length == 3 && words[0].equals("steer")) {
        return new Steering(
            Math.max(0, Integer.parseInt(words[1])),
            Math.floorMod(Integer.parseInt(words[2]), 360));
      }
    } catch (NumberFormatException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Diese Richtung gibt es nicht.");
  }
}
