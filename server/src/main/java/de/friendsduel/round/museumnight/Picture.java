package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;
import org.jspecify.annotations.Nullable;

/**
 * A picture of the half.
 *
 * @param place the number of its place in the building
 * @param carrier who carries it
 * @param noticed whether the watching team knows that its place is empty
 */
record Picture(int place, @Nullable Nickname carrier, boolean out, boolean noticed) {

  static Picture at(int place) {
    return new Picture(place, null, false, false);
  }

  boolean hangs() {
    return carrier == null && !out;
  }

  Museum.Hook hook() {
    return Museum.MUSEUM.places().get(place);
  }

  Picture takenBy(Nickname player) {
    return new Picture(place, player, false, false);
  }

  Picture broughtOut() {
    return new Picture(place, null, true, true);
  }

  Picture seenMissing() {
    return new Picture(place, carrier, out, true);
  }
}
