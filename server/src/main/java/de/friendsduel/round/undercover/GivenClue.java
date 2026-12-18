package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import org.jspecify.annotations.Nullable;

/** A clue of a player in a clue round; {@code text} is null when the time ran out. */
record GivenClue(Nickname player, @Nullable String text) {}
