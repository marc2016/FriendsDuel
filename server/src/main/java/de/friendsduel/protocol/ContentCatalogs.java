package de.friendsduel.protocol;

import java.util.List;

/** The games whose content can be edited. */
public record ContentCatalogs(List<ContentCatalogView> catalogs) implements ServerMessage {}
