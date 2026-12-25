package de.friendsduel.stats;

/** How often a game was started and how that ended; games still running are not in it. */
public record GameUsage(String game, int finished, int skipped, int abandoned) {}
