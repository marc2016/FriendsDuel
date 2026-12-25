package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPoint;
import de.friendsduel.room.Nickname;

/** Where a player's pin is; a locked one stays, any other may still move until the time is up. */
record PlayerPin(Nickname player, MapPoint point, boolean locked) {}
