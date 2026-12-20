package de.friendsduel.protocol;

/** The site admin sets up the language model; an empty key keeps the one saved before. */
public record SaveLanguageModel(String url, String model, String apiKey) implements ClientMessage {}
