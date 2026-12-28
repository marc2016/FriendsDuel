package de.friendsduel.stats;

import java.time.Instant;
import java.util.List;

/** Keeps the stars only: no nicknames, accounts or room codes. */
public interface RatingStore {

  void add(String game, int stars, Instant ratedAt);

  /** The games that were rated at least once. */
  List<GameScore> scores();
}
