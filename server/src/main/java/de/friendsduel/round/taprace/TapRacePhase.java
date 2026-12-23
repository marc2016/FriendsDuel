package de.friendsduel.round.taprace;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.List;

/** Where the round stands. Every phase but the end has its own time limit. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(TapRacePhase.Countdown.class),
  @JsonSubTypes.Type(TapRacePhase.Running.class),
  @JsonSubTypes.Type(TapRacePhase.HeatResult.class),
  @JsonSubTypes.Type(TapRacePhase.FinalResult.class),
  @JsonSubTypes.Type(TapRacePhase.Over.class)
})
sealed interface TapRacePhase {

  /** 3, 2, 1 before a race; {@code shown} is the number on every device. */
  @JsonTypeName("countdown")
  record Countdown(TimeLimit timeLimit, int shown) implements TapRacePhase {}

  @JsonTypeName("running")
  record Running(TimeLimit timeLimit) implements TapRacePhase {}

  /**
   * @param winners the teams that won the heat in the relay, empty alone
   */
  @JsonTypeName("heatResult")
  record HeatResult(TimeLimit timeLimit, List<Place> places, List<Team> winners)
      implements TapRacePhase {}

  @JsonTypeName("finalResult")
  record FinalResult(TimeLimit timeLimit, List<Team> winners) implements TapRacePhase {}

  @JsonTypeName("over")
  record Over(List<Team> winners) implements TapRacePhase {}
}
