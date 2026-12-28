package de.friendsduel.stats;

/** What the players think of a game: the average of their stars and how many rated it. */
public record GameScore(String game, double average, int ratings) {}
