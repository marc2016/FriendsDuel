package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;

/**
 * A crash in a step.
 *
 * @param cause {@code wall}, {@code snake} or {@code head}
 * @param place where the head hit, -1 outside the field
 */
record Crash(Nickname player, String cause, int place) {}
