package de.friendsduel.protocol;

import de.friendsduel.bots.AiProvider;

public record RemoveAiKey(AiProvider provider) implements ClientMessage {}
