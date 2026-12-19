package de.friendsduel.round.drawingguess;

import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;

final class PictureScoring {

  private PictureScoring() {}

  // Points for the picture times the time left over the time to draw, rounded up, at least 1.
  static int pointsFor(int points, TimeLimit timeToDraw, Instant guessedAt) {
    long total = Duration.between(timeToDraw.start(), timeToDraw.end()).toMillis();
    long left = Math.max(0, Duration.between(guessedAt, timeToDraw.end()).toMillis());
    long scaled = (points * left + total - 1) / total;
    return (int) Math.max(1, Math.min(points, scaled));
  }
}
