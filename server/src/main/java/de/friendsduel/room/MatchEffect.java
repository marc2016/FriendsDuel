package de.friendsduel.room;

import de.friendsduel.round.RoundEffect;

public sealed interface MatchEffect {

  record OfRound(String roundType, RoundEffect effect) implements MatchEffect {}

  record ScoreChanged(Team team, int points) implements MatchEffect {}
}
