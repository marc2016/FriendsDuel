package de.friendsduel.round;

import de.friendsduel.room.PlaylistEntry;

@FunctionalInterface
public interface RoundStarter {

  Round<?> start(PlaylistEntry entry, RoundStart start);

  /** Whether bots take part in rounds of this type; those that cannot sit the round out. */
  default boolean botsCanPlay(String roundTypeId) {
    return false;
  }
}
