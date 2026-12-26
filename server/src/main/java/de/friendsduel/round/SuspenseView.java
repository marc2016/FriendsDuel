package de.friendsduel.round;

import de.friendsduel.room.Team;
import java.time.Duration;
import java.util.List;

/**
 * The answers of a question while they are uncovered one after the other, before the result: every
 * device uncovers the next one after {@code millisPerAnswer}.
 */
public record SuspenseView(List<UncoveredAnswer> answers, long millisPerAnswer) {

  public record UncoveredAnswer(String nickname, Team team, String text) {}

  public static SuspenseView of(TimeLimit suspense, List<UncoveredAnswer> answers) {
    return new SuspenseView(
        answers,
        Duration.between(suspense.start(), suspense.end()).toMillis()
            / Math.max(1, answers.size()));
  }
}
