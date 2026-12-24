package de.friendsduel.bots;

/**
 * The providers whose keys a room admin can save for the thinking bots of the room. All of them
 * speak the OpenAI chat completions protocol. Their addresses are fixed, so that a room admin can
 * neither send the server to an address of their choice nor a key to anyone but its provider.
 */
public enum AiProvider {
  OPENAI("OpenAI (ChatGPT)", "https://api.openai.com/v1", "gpt-6-luna"),
  ANTHROPIC("Anthropic (Claude)", "https://api.anthropic.com/v1", "claude-haiku-5-5"),
  GOOGLE(
      "Google (Gemini)",
      "https://generativelanguage.googleapis.com/v1beta/openai",
      "gemini-flash-latest"),
  MISTRAL("Mistral", "https://api.mistral.ai/v1", "mistral-small-latest");

  private final String displayName;
  private final String url;
  private final String suggestedModel;

  AiProvider(String displayName, String url, String suggestedModel) {
    this.displayName = displayName;
    this.url = url;
    this.suggestedModel = suggestedModel;
  }

  public String displayName() {
    return displayName;
  }

  public String url() {
    return url;
  }

  /** A quick and cheap model of the provider, enough for the short replies of a bot. */
  public String suggestedModel() {
    return suggestedModel;
  }
}
