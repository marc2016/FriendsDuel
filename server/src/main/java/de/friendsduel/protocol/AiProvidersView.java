package de.friendsduel.protocol;

import java.util.List;

/**
 * Only for the room admin, and only on request.
 *
 * @param siteModelAvailable whether the bots think without a key of the room, with the language
 *     model of the site admin
 */
public record AiProvidersView(List<AiProviderView> providers, boolean siteModelAvailable)
    implements ServerMessage {}
