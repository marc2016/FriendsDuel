package de.friendsduel.places;

/**
 * A place to be found on the map: what the players read, the name shown once it is found and where
 * that is.
 */
public record MapPlace(
    String id,
    String pack,
    String question,
    String answer,
    String region,
    MapPoint point,
    String source) {}
