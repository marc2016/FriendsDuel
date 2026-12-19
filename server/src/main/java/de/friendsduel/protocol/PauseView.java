package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

// An intro pause is the red carpet intro before the first round, followed from greetingStartsAt by
// the greetings in their order, one after another; it ends at introEndsAt.
public record PauseView(
    long since,
    List<Team> missingTeams,
    boolean forMissingTeam,
    boolean intro,
    @Nullable Long introEndsAt,
    @Nullable Long greetingStartsAt,
    List<GreetingView> greetings) {}
