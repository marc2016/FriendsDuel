package de.friendsduel.protocol;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * The settings of the site for its admin. Of the language model only address and name are shown,
 * never the key.
 */
public record SiteSettingsView(
    boolean tmdbApiKeySet,
    boolean testRoundEnabled,
    boolean musicQuizEnabled,
    @Nullable String languageModelUrl,
    @Nullable String languageModelName,
    boolean languageModelKeySet,
    boolean thinkingBotsEnabled,
    boolean maintenance,
    List<SiteGameView> games)
    implements ServerMessage {}
