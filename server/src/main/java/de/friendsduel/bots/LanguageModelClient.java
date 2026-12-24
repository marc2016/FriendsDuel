package de.friendsduel.bots;

import com.openai.errors.OpenAIServiceException;
import de.friendsduel.siteadmin.LanguageModel;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.stereotype.Component;

/**
 * Asks an endpoint with the OpenAI chat completions protocol through Spring AI. What goes wrong is
 * told without the words of the endpoint, because some repeat parts of the key in them.
 */
@Component
public class LanguageModelClient {

  public enum KeyCheck {
    ACCEPTED,
    KEY_REJECTED,
    KEY_OR_MODEL_REJECTED,
    QUOTA_USED_UP,
    UNREACHABLE
  }

  private static final Logger LOG = LoggerFactory.getLogger(LanguageModelClient.class);
  private static final Duration TIMEOUT = Duration.ofSeconds(15);
  private static final int KEPT_CHAT_MODELS = 50;

  // Room for the thoughts of models that think before they reply; the longest reply is a
  // drawing.
  private static final int MAX_TOKENS = 4000;

  /** Endpoints such as a local Ollama need no key, but the client wants one. */
  static final String NO_KEY = "no-key";

  private final Map<LanguageModel, ChatModel> chatModels =
      new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<LanguageModel, ChatModel> eldest) {
          return size() > KEPT_CHAT_MODELS;
        }
      };

  /** The reply of the model, empty if it gave none. */
  String ask(LanguageModel model, List<Message> messages) {
    Generation result = chatModelFor(model).call(new Prompt(messages)).getResult();
    String text = result == null ? null : result.getOutput().getText();
    return text == null ? "" : text;
  }

  /** Tries out a key and a model with a tiny question. */
  public KeyCheck check(LanguageModel model) {
    try {
      ask(model, List.of(new UserMessage("Antworte nur mit: OK")));
      return KeyCheck.ACCEPTED;
    } catch (RuntimeException failure) {
      LOG.info("A key for thinking bots failed its check: {}", withoutWordsOfTheEndpoint(failure));
      return switch (statusOf(failure)) {
        case 401, 403 -> KeyCheck.KEY_REJECTED;
        case 400, 404, 422 -> KeyCheck.KEY_OR_MODEL_REJECTED;
        case 402, 429 -> KeyCheck.QUOTA_USED_UP;
        default -> KeyCheck.UNREACHABLE;
      };
    }
  }

  static String withoutWordsOfTheEndpoint(Throwable failure) {
    int status = statusOf(failure);
    return status == 0 ? failure.getClass().getSimpleName() : "status " + status;
  }

  private static int statusOf(Throwable failure) {
    for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
      if (cause instanceof OpenAIServiceException answered) {
        return answered.statusCode();
      }
    }
    return 0;
  }

  // Built at run time, not from properties at start, so that addresses, models and keys can change
  // while the server runs.
  private synchronized ChatModel chatModelFor(LanguageModel model) {
    return chatModels.computeIfAbsent(
        model, added -> OpenAiChatModel.builder().options(optionsFor(added)).build());
  }

  // No temperature: newer models refuse any but their own.
  static OpenAiChatOptions optionsFor(LanguageModel model) {
    var options =
        OpenAiChatOptions.builder()
            .baseUrl(model.url())
            .apiKey(model.apiKey().isEmpty() ? NO_KEY : model.apiKey())
            .model(model.model())
            .timeout(TIMEOUT)
            .maxRetries(0);
    // The models of OpenAI want the newer name of the limit, others know only the older one.
    if (model.url().equals(AiProvider.OPENAI.url())) {
      options.maxCompletionTokens(MAX_TOKENS);
    } else {
      options.maxTokens(MAX_TOKENS);
    }
    return options.build();
  }
}
