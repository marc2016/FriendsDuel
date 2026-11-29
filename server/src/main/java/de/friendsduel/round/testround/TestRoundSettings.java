package de.friendsduel.round.testround;

import de.friendsduel.room.RejectionException;

public record TestRoundSettings(int points) {

  public TestRoundSettings {
    if (points < 1) {
      throw new RejectionException("Die Testrunde braucht mindestens 1 Punkt.");
    }
  }
}
