package de.friendsduel.round.posterround;

import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

public record PosterSolution(
    String title,
    String originalTitle,
    @Nullable String solvedBy,
    @Nullable Team team,
    int points) {}
