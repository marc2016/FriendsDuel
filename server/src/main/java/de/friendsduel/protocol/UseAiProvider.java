package de.friendsduel.protocol;

import de.friendsduel.bots.AiProvider;

/** The room admin lets the thinking bots use another provider with a saved key. */
public record UseAiProvider(AiProvider provider) implements ClientMessage {}
