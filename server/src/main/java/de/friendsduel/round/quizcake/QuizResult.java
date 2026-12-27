package de.friendsduel.round.quizcake;

import de.friendsduel.room.Team;
import java.util.Map;
import java.util.Set;
import org.jspecify.annotations.Nullable;

/**
 * @param teamOptions what counts as the answer of each team; a team without one is missing
 * @param points what each team gets for this question, with the extra for a full cake
 * @param pieceFor the team that gets the piece of the cake, if any
 * @param justFull the teams whose cake this piece has filled
 */
record QuizResult(
    Map<Team, Integer> teamOptions,
    Map<Team, Integer> points,
    @Nullable Team pieceFor,
    Set<Team> justFull) {}
