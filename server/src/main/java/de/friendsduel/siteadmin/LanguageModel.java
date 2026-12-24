package de.friendsduel.siteadmin;

import java.net.URI;
import java.util.Optional;

/**
 * An endpoint that speaks the OpenAI chat completions protocol, such as OpenAI itself, a local
 * Ollama or any compatible service.
 *
 * @param url the base address, for example {@code https://api.openai.com/v1}; the requests go to
 *     {@code <url>/chat/completions}
 * @param model the name of the model at that endpoint
 * @param apiKey the key sent as bearer token, empty for endpoints without one
 */
public record LanguageModel(String url, String model, String apiKey) {

  /** The model, if address and name are given and the address is an http or https URL. */
  public static Optional<LanguageModel> of(String url, String model, String apiKey) {
    String address = url.strip().replaceAll("/+$", "");
    String name = model.strip();
    if (address.isEmpty() || name.isEmpty() || !isWebAddress(address)) {
      return Optional.empty();
    }
    return Optional.of(new LanguageModel(address, name, apiKey.strip()));
  }

  private static boolean isWebAddress(String address) {
    try {
      String scheme = URI.create(address).getScheme();
      return "http".equals(scheme) || "https".equals(scheme);
    } catch (IllegalArgumentException notAnAddress) {
      return false;
    }
  }

  public URI completions() {
    return URI.create(url + "/chat/completions");
  }

  @Override
  public String toString() {
    return "LanguageModel[url=" + url + ", model=" + model + "]";
  }
}
