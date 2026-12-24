package de.friendsduel.connection;

import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomPhase;
import java.util.ArrayList;
import java.util.List;

final class TransitionEffects {

  private TransitionEffects() {}

  static List<MatchEffect> between(Room before, Room after) {
    var effects = new ArrayList<MatchEffect>();
    if (startsARound(before, after)) {
      effects.add(
          new MatchEffect.RoundStarted(after.match().roundIndex() + 1, after.playlist().size()));
    }
    if (finishesTheEvening(before, after)) {
      effects.add(new MatchEffect.EveningFinished(after.winner()));
    }
    return effects;
  }

  // Intro and lead run in the round break, so a round starts for the show only as the card of the
  // round break gives way to it.
  private static boolean startsARound(Room before, Room after) {
    return after.phase() == RoomPhase.ROUND
        && (before.phase() != RoomPhase.ROUND
            || before.match().roundIndex() != after.match().roundIndex());
  }

  private static boolean finishesTheEvening(Room before, Room after) {
    return after.phase() == RoomPhase.RESULT && before.phase() != RoomPhase.RESULT;
  }
}
