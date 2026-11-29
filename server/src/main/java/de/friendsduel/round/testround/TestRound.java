package de.friendsduel.round.testround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.List;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "state")
@JsonSubTypes({
  @JsonSubTypes.Type(TestRound.Open.class),
  @JsonSubTypes.Type(TestRound.Won.class),
  @JsonSubTypes.Type(TestRound.TimedOut.class)
})
sealed interface TestRound {

  @JsonTypeName("open")
  record Open(int points, Map<Team, List<Nickname>> teams, TimeLimit timeLimit)
      implements TestRound {}

  @JsonTypeName("won")
  record Won(int points, Nickname firstBuzzer, Team team) implements TestRound {}

  @JsonTypeName("timedOut")
  record TimedOut() implements TestRound {}
}
