package de.friendsduel.round.bluffgame;

import de.friendsduel.room.Nickname;
import java.util.List;

/** One answer to vote on, with its kind and authors, which only the server knows until revealed. */
record BallotAnswer(int number, String text, Kind kind, List<Nickname> authors) {

  enum Kind {
    TRUTH,
    BLUFF,
    DECOY
  }

  BallotAnswer {
    authors = List.copyOf(authors);
  }

  boolean isBy(Nickname player) {
    return authors.contains(player);
  }
}
