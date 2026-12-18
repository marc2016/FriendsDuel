package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;

record Written(Nickname player, int category, String text) {

  boolean isSameFieldAs(Written other) {
    return player.equals(other.player) && category == other.category;
  }
}
