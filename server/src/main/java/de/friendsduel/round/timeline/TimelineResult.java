package de.friendsduel.round.timeline;

import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/**
 * How a card ended up on the line.
 *
 * @param position where the card lies on the line now
 * @param placer the team whose card it was
 * @param scorer the team that found the right gap, if any
 */
record TimelineResult(int position, Team placer, @Nullable Team scorer, int points) {}
