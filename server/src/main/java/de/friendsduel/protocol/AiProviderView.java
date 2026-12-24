package de.friendsduel.protocol;

import de.friendsduel.bots.AiProvider;

/**
 * A provider for thinking bots as the room admin sees it. Of the key it only tells that there is
 * one.
 *
 * @param model the model saved with the key, else the suggested one
 */
public record AiProviderView(
    AiProvider provider, String name, String model, boolean keySet, boolean inUse) {}
