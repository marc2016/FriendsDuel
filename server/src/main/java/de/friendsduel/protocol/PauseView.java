package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

// An intro pause is the red carpet intro before the first round; it ends at introEndsAt.
public record PauseView(
    long since,
    List<Team> missingTeams,
    boolean forMissingTeam,
    boolean intro,
    @Nullable Long introEndsAt) {}
