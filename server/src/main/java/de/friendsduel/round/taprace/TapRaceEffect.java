package de.friendsduel.round.taprace;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

/** Show moments of the tap race. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(TapRaceEffect.TapRaceFinished.class),
  @JsonSubTypes.Type(TapRaceEffect.TapRaceHandedOver.class),
  @JsonSubTypes.Type(TapRaceEffect.TapRaceHeatOver.class),
  @JsonSubTypes.Type(TapRaceEffect.TapRaceOver.class)
})
public sealed interface TapRaceEffect {

  /** A lane reached the finish; {@code owner} is a nickname alone and a team in the relay. */
  @JsonTypeName("finished")
  record TapRaceFinished(String owner, Team team, int place) implements TapRaceEffect {}

  @JsonTypeName("handedOver")
  record TapRaceHandedOver(Team team, String from, String to) implements TapRaceEffect {}

  @JsonTypeName("heatOver")
  record TapRaceHeatOver(int heat, List<Team> winners) implements TapRaceEffect {}

  @JsonTypeName("raceOver")
  record TapRaceOver(List<Team> winners) implements TapRaceEffect {}
}
