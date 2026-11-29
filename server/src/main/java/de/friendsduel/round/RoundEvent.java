package de.friendsduel.round;

import de.friendsduel.room.Nickname;

public sealed interface RoundEvent {

  record PlayerActed(Nickname player, RoundAction action) implements RoundEvent {}

  record TimeUp() implements RoundEvent {}
}
