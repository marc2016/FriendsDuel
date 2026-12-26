package de.friendsduel.round;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * How long the show takes its time around a question, the same in every game.
 *
 * @param reading how long a new question stands there before its time runs and answers count
 * @param suspense how long the answers of all players are uncovered one by one, at most
 * @param standings how long the show stays after the result, unless the room admin moves it on
 */
@Component
public record ShowPace(
    @Value("${friendsduel.pace.reading:4s}") Duration reading,
    @Value("${friendsduel.pace.suspense:6s}") Duration suspense,
    @Value("${friendsduel.pace.standings:5s}") Duration standings) {

  /** Without any of these breaks: the show goes on at once. */
  public static final ShowPace NONE = new ShowPace(Duration.ZERO, Duration.ZERO, Duration.ZERO);

  private static final Duration LONGEST_PER_ANSWER = Duration.ofMillis(1500);

  /** How long to uncover this many answers one by one: a few do not take the whole time. */
  public Duration suspenseFor(int answers) {
    Duration unhurried = LONGEST_PER_ANSWER.multipliedBy(answers);
    return unhurried.compareTo(suspense) < 0 ? unhurried : suspense;
  }
}
