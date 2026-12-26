package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

// An intro pause is the red carpet intro before the first round, followed from greetingStartsAt by
// the greetings in their order, one after another; it ends at introEndsAt, or once the room admin
// moves on if the room admin moves the show on. A reading pause lets everyone read a new question
// until endsAt, before its time runs. A pause for the standings holds after the result of a
// question until endsAt or, without one, until the room admin moves the show on. Any other pause is
// a break in the talk show
// corner; once the room admin has ended it, everyone is back at the game at endsAt.
public record PauseView(
    long since,
    List<Team> missingTeams,
    boolean forMissingTeam,
    boolean intro,
    boolean reading,
    boolean standings,
    @Nullable Long introEndsAt,
    @Nullable Long greetingStartsAt,
    List<GreetingView> greetings,
    @Nullable Long endsAt) {}
