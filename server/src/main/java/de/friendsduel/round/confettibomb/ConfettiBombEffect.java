package de.friendsduel.round.confettibomb;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;

/** Show moments of the confetti bomb. None of them tells what is on the front. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(ConfettiBombEffect.ModuleSolved.class),
  @JsonSubTypes.Type(ConfettiBombEffect.FaultMade.class),
  @JsonSubTypes.Type(ConfettiBombEffect.BombDefused.class),
  @JsonSubTypes.Type(ConfettiBombEffect.BombWentOff.class)
})
public sealed interface ConfettiBombEffect {

  /**
   * @param module the number of the module, counted from 1
   * @param next who goes to the bomb now
   */
  @JsonTypeName("moduleSolved")
  record ModuleSolved(int module, String next) implements ConfettiBombEffect {}

  @JsonTypeName("faultMade")
  record FaultMade(String player, int faults, int seconds) implements ConfettiBombEffect {}

  @JsonTypeName("bombDefused")
  record BombDefused() implements ConfettiBombEffect {}

  @JsonTypeName("bombWentOff")
  record BombWentOff() implements ConfettiBombEffect {}
}
