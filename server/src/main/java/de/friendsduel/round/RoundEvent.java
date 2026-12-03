package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import java.time.Instant;

public sealed interface RoundEvent {

  record PlayerActed(Nickname player, RoundAction action, RoundInput input, Instant at)
      implements RoundEvent {}

  record TimeUp(Instant at) implements RoundEvent {}

  record WakeUp(Instant at) implements RoundEvent {}

  record PlayerLeft(Nickname player, Instant at) implements RoundEvent {}
}
