package de.friendsduel.protocol;

import de.friendsduel.bots.AiProvider;

/** The room admin saves the key of a provider; an empty key keeps the one saved before. */
public record SaveAiKey(AiProvider provider, String model, String apiKey) implements ClientMessage {

  /** Without the key, so that it never ends up in a log. */
  @Override
  public String toString() {
    return "SaveAiKey[provider=%s, model=%s]".formatted(provider, model);
  }
}
