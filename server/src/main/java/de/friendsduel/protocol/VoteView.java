package de.friendsduel.protocol;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * The vote for the games of the evening. With an evening full of surprises the count is secret, and
 * only the room admin gets the winners. startsAt is the moment the evening starts by itself;
 * without it, the room admin starts it.
 */
public record VoteView(
    long startedAt,
    long endsAt,
    int votesPerPlayer,
    List<VoteCandidateView> candidates,
    boolean secret,
    List<String> own,
    List<String> done,
    boolean closed,
    @Nullable List<String> winners,
    @Nullable Long startsAt) {}
