package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

public sealed interface Viewer {

  record Player(Nickname nickname, Team team) implements Viewer {}

  record Spectator() implements Viewer {}
}
