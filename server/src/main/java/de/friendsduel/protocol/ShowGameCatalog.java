package de.friendsduel.protocol;

/** Asks for the games on offer, for the library of a visitor without a room. */
public record ShowGameCatalog() implements ClientMessage {}
