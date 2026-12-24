package de.friendsduel.protocol;

import de.friendsduel.round.SoloPlay;

/** A game on offer and what a visitor alone can do with it. */
public record CatalogGame(RoundTypeView roundType, SoloPlay soloPlay) {}
