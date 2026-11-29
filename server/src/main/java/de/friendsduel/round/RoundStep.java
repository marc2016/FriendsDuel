package de.friendsduel.round;

import java.util.List;

public record RoundStep<R>(R state, List<RoundEffect> effects) {

  public static <R> RoundStep<R> withoutEffects(R state) {
    return new RoundStep<>(state, List.of());
  }
}
