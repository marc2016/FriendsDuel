package de.friendsduel.round.reactionround;

import de.friendsduel.room.RejectionException;

/** The settings of one reaction round: how many heats it has and how many points each brings. */
public record ReactionRoundSettings(int heats, int points) {

  public ReactionRoundSettings {
    if (heats < 1 || heats > 10) {
      throw new RejectionException("Die Zahl der Durchgänge muss zwischen 1 und 10 liegen.");
    }
    if (points < 1 || points > 100) {
      throw new RejectionException("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
    }
  }
}
