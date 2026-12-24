package de.friendsduel.round.alienalarm;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/** What a device sends: {@code aim 1 270 on} or {@code send 1 KRABBLER 240}. */
sealed interface Command {

  /**
   * @param half the half it belongs to, because one can still be on its way when it ends
   * @param angle in degrees clockwise from the right
   */
  record Aim(int half, int angle, boolean fires) implements Command {}

  /**
   * @param edge the place on the edge of the field
   */
  record Send(int half, AlienKind kind, int edge) implements Command {}

  /** {@code power 1 TURBO} */
  record Power(int half, AlienPower power) implements Command {}

  static Command of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      if (words.length == 4 && words[0].equals("aim")) {
        return new Aim(
            Integer.parseInt(words[1]),
            Math.floorMod(Integer.parseInt(words[2]), 360),
            words[3].equals("on"));
      }
      if (words.length == 3 && words[0].equals("power")) {
        return new Power(Integer.parseInt(words[1]), AlienPower.valueOf(words[2]));
      }
      if (words.length == 4 && words[0].equals("send")) {
        AlienKind kind = AlienKind.valueOf(words[2]);
        if (kind.canBeSent()) {
          return new Send(
              Integer.parseInt(words[1]),
              kind,
              Math.floorMod(Integer.parseInt(words[3]), AlienAlarmRules.EDGE));
        }
      }
    } catch (IllegalArgumentException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht beim Alien-Alarm nicht.");
  }
}
