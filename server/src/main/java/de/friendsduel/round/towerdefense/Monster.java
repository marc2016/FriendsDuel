package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

/** A monster on a field or waiting at its gate; its colour is the colour of its sender. */
record Monster(int number, Nickname sender, Team team, int place, int health) {

  Monster at(int next) {
    return new Monster(number, sender, team, next, health);
  }

  Monster hit(int damage) {
    return new Monster(number, sender, team, place, health - damage);
  }
}
