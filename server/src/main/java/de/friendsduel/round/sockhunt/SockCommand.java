package de.friendsduel.round.sockhunt;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/** What a device sends: {@code aim 120 88}, {@code throw 120 88} or {@code reload}. */
sealed interface SockCommand {

  record Aim(int x, int y) implements SockCommand {}

  record Throw(int x, int y) implements SockCommand {}

  record Reload() implements SockCommand {}

  static SockCommand of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      if (words.length == 1 && words[0].equals("reload")) {
        return new Reload();
      }
      if (words.length == 3 && words[0].equals("aim")) {
        return new Aim(
            within(words[1], SockHuntRules.WIDTH), within(words[2], SockHuntRules.HEIGHT));
      }
      if (words.length == 3 && words[0].equals("throw")) {
        return new Throw(
            within(words[1], SockHuntRules.WIDTH), within(words[2], SockHuntRules.HEIGHT));
      }
    } catch (NumberFormatException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht bei der Sockenjagd nicht.");
  }

  private static int within(String word, int most) {
    return Math.clamp(Integer.parseInt(word), 0, most);
  }
}
