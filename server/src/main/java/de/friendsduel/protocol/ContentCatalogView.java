package de.friendsduel.protocol;

import de.friendsduel.content.ContentField;
import java.util.List;

public record ContentCatalogView(
    String game,
    String name,
    boolean extendable,
    List<ContentPackView> packs,
    List<ContentField> fields) {}
