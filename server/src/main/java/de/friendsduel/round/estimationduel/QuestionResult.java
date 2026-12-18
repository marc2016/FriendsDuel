package de.friendsduel.round.estimationduel;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/** The outcome of one question: every estimate, closest first, and the points per team. */
record QuestionResult(
    List<ScoredEstimate> estimates, List<Team> winners, Map<Team, Integer> points) {

  record ScoredEstimate(
      Nickname player,
      Team team,
      long value,
      long distance,
      @Nullable Long percent,
      boolean closest,
      boolean bullseye) {}
}
