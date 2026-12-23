package de.friendsduel.protocol;

import java.util.List;

/** All votes of the player, replacing earlier ones; a game once for every vote on it. */
public record CastVotes(List<String> games, boolean done) implements ClientMessage {}
