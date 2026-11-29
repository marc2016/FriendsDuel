package de.friendsduel.round;

import de.friendsduel.room.Team;

public sealed interface RoundEffect {

  Record content();

  record ForEveryone(Record content) implements RoundEffect {}

  record ForTeam(Team team, Record content) implements RoundEffect {}
}
