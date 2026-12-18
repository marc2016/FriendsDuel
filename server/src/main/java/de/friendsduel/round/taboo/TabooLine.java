package de.friendsduel.round.taboo;

/** A typed hint of the explainer or a typed guess that missed. */
public record TabooLine(String player, String text, boolean hint) {}
