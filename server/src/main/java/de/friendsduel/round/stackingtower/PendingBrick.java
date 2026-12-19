package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Nickname;

/**
 * The brick a team sets now.
 *
 * @param number the number of the brick in the team, counted from 1, also over missed and expired
 *     ones
 * @param startMillis when it begins to swing, in milliseconds after the anchor
 */
record PendingBrick(int number, Nickname player, long startMillis) {}
