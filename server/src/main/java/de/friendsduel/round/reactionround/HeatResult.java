package de.friendsduel.round.reactionround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/** The scored heat: everyone of the round in the order of the ranking, winners and points. */
record HeatResult(List<Ranked> ranking, List<Team> winners, Map<Team, Integer> points) {

  record Ranked(
      Nickname player,
      Team team,
      ReactionOutcome outcome,
      @Nullable Integer millis,
      boolean winner) {}
}
