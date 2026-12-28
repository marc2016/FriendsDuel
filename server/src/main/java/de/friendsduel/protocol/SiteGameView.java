package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/**
 * A game as the site admin sees it.
 *
 * @param switchedOn whether the site admin offers it on this server
 * @param obstacle why it is not offered although it is switched on, null if nothing is in the way
 * @param averageRating the average of the stars from its players, null as long as nobody rated it
 * @param ratings how many times it was rated
 */
public record SiteGameView(
    String id,
    String name,
    boolean switchedOn,
    @Nullable String obstacle,
    @Nullable Double averageRating,
    int ratings) {}
