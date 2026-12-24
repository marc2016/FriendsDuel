package de.friendsduel.round.alienalarm;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

/** The picture of the alien alarm, ten times a second, and its show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(AlienAlarmEffect.AliensMoved.class),
  @JsonSubTypes.Type(AlienAlarmEffect.StationHit.class),
  @JsonSubTypes.Type(AlienAlarmEffect.ShockWave.class),
  @JsonSubTypes.Type(AlienAlarmEffect.PowerUsed.class)
})
public sealed interface AlienAlarmEffect {

  @JsonTypeName("aliensMoved")
  record AliensMoved(AlarmPicture picture) implements AlienAlarmEffect {}

  /** At least one alien reached the station in this tick. */
  @JsonTypeName("stationHit")
  record StationHit() implements AlienAlarmEffect {}

  /**
   * The station lost a quarter of its energy and blew all aliens away.
   *
   * @param defenders the team on the station
   */
  @JsonTypeName("shockWave")
  record ShockWave(Team defenders) implements AlienAlarmEffect {}

  /** An attacker used a power. */
  @JsonTypeName("powerUsed")
  record PowerUsed(AlienPower power) implements AlienAlarmEffect {}
}
