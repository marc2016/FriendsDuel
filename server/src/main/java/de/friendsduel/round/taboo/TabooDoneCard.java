package de.friendsduel.round.taboo;

import org.jspecify.annotations.Nullable;

/** A card that is done, with the guardian who buzzed or the player whose typed guess hit. */
public record TabooDoneCard(String term, TabooOutcome outcome, @Nullable String by) {}
