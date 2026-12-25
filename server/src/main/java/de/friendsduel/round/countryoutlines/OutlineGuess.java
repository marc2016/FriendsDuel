package de.friendsduel.round.countryoutlines;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

/** A guess at the current outline, made while so many hints were shown. */
record OutlineGuess(Nickname player, Team team, int hints, String text, boolean right) {

  int points() {
    return right ? CountryOutlines.pointsWith(hints) : 0;
  }
}
