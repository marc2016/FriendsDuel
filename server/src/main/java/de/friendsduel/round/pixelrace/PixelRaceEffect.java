package de.friendsduel.round.pixelrace;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;

/** The picture of the race, twenty times a second, and its show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PixelRaceEffect.CarsMoved.class),
  @JsonSubTypes.Type(PixelRaceEffect.RaceStarted.class),
  @JsonSubTypes.Type(PixelRaceEffect.CarHit.class),
  @JsonSubTypes.Type(PixelRaceEffect.CarFinished.class),
  @JsonSubTypes.Type(PixelRaceEffect.ExtraUsed.class)
})
public sealed interface PixelRaceEffect {

  @JsonTypeName("carsMoved")
  record CarsMoved(RacePicture picture) implements PixelRaceEffect {}

  /** The light turned green. */
  @JsonTypeName("raceStarted")
  record RaceStarted() implements PixelRaceEffect {}

  /**
   * A car drove into a trap.
   *
   * @param shielded whether only its bubble burst
   */
  @JsonTypeName("carHit")
  record CarHit(String nickname, Extra trap, boolean shielded) implements PixelRaceEffect {}

  @JsonTypeName("carFinished")
  record CarFinished(String nickname, int place) implements PixelRaceEffect {}

  @JsonTypeName("extraUsed")
  record ExtraUsed(String nickname, Extra extra) implements PixelRaceEffect {}
}
