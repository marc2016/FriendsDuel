package de.friendsduel.round;

import de.friendsduel.room.PlaylistEntry;

@FunctionalInterface
public interface RoundStarter {

  Round<?> start(PlaylistEntry entry, RoundStart start);
}
