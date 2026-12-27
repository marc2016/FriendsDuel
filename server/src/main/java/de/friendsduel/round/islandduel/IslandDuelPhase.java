package de.friendsduel.round.islandduel;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(IslandDuelPhase.Settling.class),
  @JsonSubTypes.Type(IslandDuelPhase.Rolling.class),
  @JsonSubTypes.Type(IslandDuelPhase.Harvest.class),
  @JsonSubTypes.Type(IslandDuelPhase.Building.class),
  @JsonSubTypes.Type(IslandDuelPhase.Result.class),
  @JsonSubTypes.Type(IslandDuelPhase.Over.class)
})
sealed interface IslandDuelPhase {

  /** One team after the other chooses the corner of a village it starts with. */
  @JsonTypeName("settling")
  record Settling(TimeLimit timeLimit, Team team) implements IslandDuelPhase {}

  /** The builder of this team throws the dice for everyone. */
  @JsonTypeName("rolling")
  record Rolling(TimeLimit timeLimit, Team team) implements IslandDuelPhase {}

  /**
   * Everybody sees what the dice bring.
   *
   * @param yields what each team gets, already in its stock
   */
  @JsonTypeName("harvest")
  record Harvest(TimeLimit timeLimit, IslandDice dice, Map<Team, IslandStock> yields)
      implements IslandDuelPhase {}

  /**
   * Both teams build at the same time.
   *
   * @param done the teams that need no more time
   * @param since when each team did something last, from which its bots take their time
   */
  @JsonTypeName("building")
  record Building(TimeLimit timeLimit, IslandDice dice, Set<Team> done, Map<Team, Instant> since)
      implements IslandDuelPhase {

    Building withDone(Set<Team> next) {
      return new Building(timeLimit, dice, next, since);
    }

    Building actedBy(Team team, Instant at) {
      Map<Team, Instant> next = new EnumMap<>(Team.class);
      next.putAll(since);
      next.put(team, at);
      return new Building(timeLimit, dice, done, next);
    }
  }

  @JsonTypeName("result")
  record Result(TimeLimit timeLimit) implements IslandDuelPhase {}

  @JsonTypeName("over")
  record Over() implements IslandDuelPhase {}
}
