package de.friendsduel.round.museumnight;

import de.friendsduel.room.RejectionException;
import de.friendsduel.round.walking.Walker;
import org.jspecify.annotations.Nullable;

/**
 * What a device asks for. Each one names its half, because it can still be on its way when it ends.
 */
sealed interface Command {

  int half();

  /**
   * @param step the running number of the step
   */
  record Walk(int half, long step, int x, int y) implements Command {}

  /** A sneaker holds the button to take a picture down, or lets it go. */
  record Hang(int half, boolean held) implements Command {}

  record CutPower(int half) implements Command {}

  record Choose(int half, int camera) implements Command {}

  /**
   * @param direction -1 for left, 1 for right, 0 to stop
   */
  record Turn(int half, int direction) implements Command {}

  record Alarm(int half) implements Command {}

  static Command of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      Command command = read(words);
      if (command != null) {
        return command;
      }
    } catch (IllegalArgumentException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht im Museum nicht.");
  }

  private static @Nullable Command read(String[] words) {
    return switch (words[0] + " " + words.length) {
      case "walk 5" ->
          new Walk(half(words), Long.parseLong(words[2]), speed(words[3]), speed(words[4]));
      case "hang 3" ->
          switch (words[2]) {
            case "on" -> new Hang(half(words), true);
            case "off" -> new Hang(half(words), false);
            default -> null;
          };
      case "power 2" -> new CutPower(half(words));
      case "camera 3" -> new Choose(half(words), Integer.parseInt(words[2]));
      case "turn 3" -> new Turn(half(words), Math.clamp(Integer.parseInt(words[2]), -1, 1));
      case "alarm 2" -> new Alarm(half(words));
      default -> null;
    };
  }

  private static int half(String[] words) {
    return Integer.parseInt(words[1]);
  }

  private static int speed(String word) {
    return Math.clamp(Integer.parseInt(word), -Walker.FULL_SPEED, Walker.FULL_SPEED);
  }
}
