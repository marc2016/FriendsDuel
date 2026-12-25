package de.friendsduel.protocol;

import java.util.List;

/** An entry in a list; the problems say why its game never plays it. */
public record ContentSummaryView(
    String game, String entry, String pack, String title, boolean enabled, List<String> problems) {}
