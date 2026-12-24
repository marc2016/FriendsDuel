package de.friendsduel.round.confettibomb;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import java.time.Instant;

/** Where the round stands. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(ConfettiBombPhase.Defusing.class),
  @JsonSubTypes.Type(ConfettiBombPhase.Review.class),
  @JsonSubTypes.Type(ConfettiBombPhase.Over.class)
})
sealed interface ConfettiBombPhase {

  @JsonTypeName("defusing")
  record Defusing() implements ConfettiBombPhase {}

  /**
   * Everybody sees front, manual and solution of one module.
   *
   * @param module its place, counted from 0
   */
  @JsonTypeName("review")
  record Review(BombOutcome outcome, int module, Instant until) implements ConfettiBombPhase {}

  @JsonTypeName("over")
  record Over() implements ConfettiBombPhase {}
}
