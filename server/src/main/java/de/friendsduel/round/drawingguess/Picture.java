package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.room.Team;

record Picture(Team team, DrawingTerm term) {

  Picture withTerm(DrawingTerm other) {
    return new Picture(team, other);
  }
}
