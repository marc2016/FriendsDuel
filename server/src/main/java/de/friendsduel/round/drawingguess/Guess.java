package de.friendsduel.round.drawingguess;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

// Guesses saved before bots drew and guessed do not know when they were made.
record Guess(Nickname player, Team team, String text, boolean near, @Nullable Instant at) {}
