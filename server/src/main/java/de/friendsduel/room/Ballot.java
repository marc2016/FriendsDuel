package de.friendsduel.room;

import java.util.List;

/** The votes of one player, a game once for every vote on it, and whether the player is done. */
public record Ballot(Nickname player, List<String> games, boolean done) {}
