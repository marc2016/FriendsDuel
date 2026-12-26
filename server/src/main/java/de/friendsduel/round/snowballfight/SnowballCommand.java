package de.friendsduel.round.snowballfight;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * What a device sends: {@code walk 90}, {@code stop}, {@code duck}, {@code stand} or {@code throw
 * SIZE_2 -50 400 800}.
 */
sealed interface SnowballCommand {

  /**
   * @param degrees 0 to the right, 90 to the front
   */
  record Turn(int degrees) implements SnowballCommand {}

  record Stop() implements SnowballCommand {}

  record Duck() implements SnowballCommand {}

  record Stand() implements SnowballCommand {}

  /**
   * @param aside in tenths of a degree from straight across the field, above 0 to the front
   * @param rise in tenths of a degree above the ground
   * @param power from 0 to {@link SnowballFightRules#FULL_POWER}
   */
  record Throw(SnowballKind kind, int aside, int rise, int power) implements SnowballCommand {}

  static SnowballCommand of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      switch (words[0] + words.length) {
        case "walk2":
          return new Turn(Math.floorMod(Integer.parseInt(words[1]), 360));
        case "stop1":
          return new Stop();
        case "duck1":
          return new Duck();
        case "stand1":
          return new Stand();
        case "throw5":
          return new Throw(
              SnowballKind.valueOf(words[1]),
              Math.clamp(
                  Integer.parseInt(words[2]),
                  -SnowballFightRules.MOST_ASIDE,
                  SnowballFightRules.MOST_ASIDE),
              Math.clamp(
                  Integer.parseInt(words[3]),
                  SnowballFightRules.LOWEST_RISE,
                  SnowballFightRules.HIGHEST_RISE),
              Math.clamp(Integer.parseInt(words[4]), 0, SnowballFightRules.FULL_POWER));
        default:
          break;
      }
    } catch (IllegalArgumentException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException("Das geht bei der Schneeballschlacht nicht.");
  }
}
