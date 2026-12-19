package de.friendsduel.round.drawingguess;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

record Guess(Nickname player, Team team, String text, boolean near) {}
