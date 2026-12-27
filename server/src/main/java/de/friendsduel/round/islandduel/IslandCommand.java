package de.friendsduel.round.islandduel;

import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

/**
 * What a device sends: {@code roll}, {@code road 31 40}, {@code village 31}, {@code castle 31},
 * {@code swap WOOD STONE} or {@code done}.
 */
sealed interface IslandCommand {

  String REJECTED = "Das geht beim Insel-Duell nicht.";

  /** A place on the island; the only commands a teammate may send as a tip. */
  sealed interface Place extends IslandCommand {}

  record Roll() implements IslandCommand {}

  record BuildRoad(IslandRoad road) implements Place {}

  record BuildVillage(int corner) implements Place {}

  record BuildCastle(int corner) implements Place {}

  record Swap(IslandResource given, IslandResource taken) implements IslandCommand {}

  record Done() implements IslandCommand {}

  static IslandCommand of(@Nullable String text) {
    String[] words = String.valueOf(text).split(" ");
    try {
      switch (words[0] + words.length) {
        case "roll1":
          return new Roll();
        case "road3":
          return new BuildRoad(
              IslandRoad.between(Integer.parseInt(words[1]), Integer.parseInt(words[2])));
        case "village2":
          return new BuildVillage(Integer.parseInt(words[1]));
        case "castle2":
          return new BuildCastle(Integer.parseInt(words[1]));
        case "swap3":
          return new Swap(IslandResource.valueOf(words[1]), IslandResource.valueOf(words[2]));
        case "done1":
          return new Done();
        default:
          break;
      }
    } catch (IllegalArgumentException unreadable) {
      // Rejected below like any other unknown command.
    }
    throw new RejectionException(REJECTED);
  }
}
