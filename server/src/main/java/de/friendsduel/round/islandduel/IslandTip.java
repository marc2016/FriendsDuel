package de.friendsduel.round.islandduel;

import de.friendsduel.room.Nickname;

/**
 * Where a teammate would build.
 *
 * @param command the place as in {@link IslandCommand}, such as {@code village 31}
 */
record IslandTip(Nickname player, String command) {}
