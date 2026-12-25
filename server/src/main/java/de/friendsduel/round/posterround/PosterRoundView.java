package de.friendsduel.round.posterround;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

public record PosterRoundView(
    PosterPhase phase,
    int posterNumber,
    int posterCount,
    @Nullable String imageUrl,
    int stage,
    @Nullable PosterReveal revealMode,
    boolean fromTmdb,
    int pointsNow,
    @Nullable String answering,
    @Nullable Team answeringTeam,
    List<String> lockedOut,
    List<PosterGuess> wrongTitles,
    @Nullable List<String> options,
    @Nullable PosterSolution solution,
    Map<Team, Integer> scores) {}
