package de.friendsduel.protocol;

import java.util.List;

/** The games on offer, in the order of the lobby. */
public record GameCatalog(List<CatalogGame> games) implements ServerMessage {}
