package de.friendsduel.round.testround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.List;
import java.util.Map;

sealed interface TestRound {

  record Open(int points, Map<Team, List<Nickname>> teams, TimeLimit timeLimit)
      implements TestRound {}

  record Won(int points, Nickname firstBuzzer, Team team) implements TestRound {}

  record TimedOut() implements TestRound {}
}
