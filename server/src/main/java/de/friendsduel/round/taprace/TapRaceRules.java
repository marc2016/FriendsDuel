package de.friendsduel.round.taprace;

import java.time.Duration;
import java.util.List;

/** The fixed values of the tap race, in one place so that a test game can tune them. */
final class TapRaceRules {

  static final int DISTANCE = 120;
  static final int COUNTDOWN_SECONDS = 3;
  static final Duration SOLO_RACE = Duration.ofSeconds(15);
  static final Duration RELAY_RACE = Duration.ofSeconds(20);
  static final Duration HEAT_RESULT = Duration.ofSeconds(5);
  static final Duration FINAL_RESULT = Duration.ofSeconds(8);
  static final int TAPS_PER_SECOND = 15;
  static final int BUCKET_SIZE = 15;
  static final int MOST_TAPS_PER_REPORT = 30;
  static final List<Integer> RACE_POINTS = List.of(20, 15, 10);
  static final int RACE_POINTS_AFTER_THIRD = 5;

  private TapRaceRules() {}

  static int racePointsFor(int place, int taps) {
    if (taps == 0) {
      return 0;
    }
    return place <= RACE_POINTS.size() ? RACE_POINTS.get(place - 1) : RACE_POINTS_AFTER_THIRD;
  }
}
