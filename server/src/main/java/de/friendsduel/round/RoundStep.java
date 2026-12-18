package de.friendsduel.round;

import java.util.List;

// A light step changes only what the effects already tell: the platform sends the effects but no
// new views, and saves the room a little later instead of at once.
public record RoundStep<R>(R state, List<RoundEffect> effects, boolean light) {

  public RoundStep(R state, List<RoundEffect> effects) {
    this(state, effects, false);
  }

  public static <R> RoundStep<R> withoutEffects(R state) {
    return new RoundStep<>(state, List.of());
  }

  public static <R> RoundStep<R> light(R state, List<RoundEffect> effects) {
    return new RoundStep<>(state, effects, true);
  }
}
