package de.friendsduel.protocol;

import java.util.List;

/** The first entries of a search, and how many were found in all. */
public record ContentResults(int found, List<ContentSummaryView> entries)
    implements ServerMessage {}
