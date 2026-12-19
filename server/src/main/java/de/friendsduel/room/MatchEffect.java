package de.friendsduel.room;

import de.friendsduel.round.RoundEffect;
import java.time.Instant;
import java.util.Optional;

public sealed interface MatchEffect {

  record OfRound(String roundType, RoundEffect effect) implements MatchEffect {}

  record ScoreChanged(Team team, int points) implements MatchEffect {}

  record ScoreCorrected(Team team, int amount) implements MatchEffect {}

  record RoundStarted(int number, int count) implements MatchEffect {}

  record EveningFinished(Optional<Team> winner) implements MatchEffect {}

  record Waved(Nickname player, Instant at) implements MatchEffect {}
}
