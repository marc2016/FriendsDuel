package de.friendsduel.round.pixelrace;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/** What a device sends: {@code steer 120 -1} or {@code use}. */
sealed interface Command {

  /**
   * @param tick from which tick on it counts, because the device is ahead of the server
   * @param direction -1 for left, 0 for straight on, 1 for right
   */
  record Steer(int tick, int direction) implements Command {}

  record Use() implements Command {}

  static Command of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      if (words.length == 1 && words[0].equals("use")) {
        return new Use();
      }
      if (words.length == 3 && words[0].equals("steer")) {
        return new Steer(
            Math.max(0, Integer.parseInt(words[1])), Integer.signum(Integer.parseInt(words[2])));
      }
    } catch (NumberFormatException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht beim Pixel-Rennen nicht.");
  }
}
