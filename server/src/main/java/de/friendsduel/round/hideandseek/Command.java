package de.friendsduel.round.hideandseek;

import de.friendsduel.room.RejectionException;
import de.friendsduel.round.walking.Walker;
import org.jspecify.annotations.Nullable;

/** What a device sends: {@code walk 1 27 100 -40}, {@code costume BARREL} or {@code catch}. */
sealed interface Command {

  /**
   * @param half the half the step belongs to, because one can still be on its way when it ends
   * @param step the running number of the step
   */
  record Walk(int half, long step, int x, int y) implements Command {}

  /** Without a costume the hider takes it off. */
  record Dress(@Nullable Costume costume) implements Command {}

  record Catch() implements Command {}

  static Command of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      if (words[0].equals("walk") && words.length == 5) {
        return new Walk(
            Integer.parseInt(words[1]), Long.parseLong(words[2]), speed(words[3]), speed(words[4]));
      }
      if (words[0].equals("costume") && words.length == 2) {
        return new Dress(words[1].equals("NONE") ? null : Costume.valueOf(words[1]));
      }
      if (words[0].equals("catch") && words.length == 1) {
        return new Catch();
      }
    } catch (IllegalArgumentException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht beim Versteckspiel nicht.");
  }

  private static int speed(String word) {
    return Math.clamp(Integer.parseInt(word), -Walker.FULL_SPEED, Walker.FULL_SPEED);
  }
}
