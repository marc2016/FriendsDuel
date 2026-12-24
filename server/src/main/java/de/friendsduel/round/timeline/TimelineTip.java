package de.friendsduel.round.timeline;

import de.friendsduel.room.Nickname;
import java.time.Instant;

/**
 * The gap a player would choose. Gap 0 lies before the first card of the line, gap n after its nth.
 *
 * @param at since when the player has been for this gap
 * @param locked whether the player has logged it in and cannot change it any more
 */
record TimelineTip(Nickname player, int gap, Instant at, boolean locked) {}
