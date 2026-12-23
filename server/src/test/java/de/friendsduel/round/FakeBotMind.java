package de.friendsduel.round;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;

/** A language model for tests: answers every question with the reply its function gives. */
public final class FakeBotMind implements BotMind {

  private final Function<BotQuestion, Optional<String>> replies;
  private final List<BotQuestion> asked = new ArrayList<>();

  private FakeBotMind(Function<BotQuestion, Optional<String>> replies) {
    this.replies = replies;
  }

  public static FakeBotMind answering(Function<BotQuestion, String> replies) {
    return new FakeBotMind(question -> Optional.of(replies.apply(question)));
  }

  public static FakeBotMind silent() {
    return new FakeBotMind(question -> Optional.empty());
  }

  public List<BotQuestion> asked() {
    return asked;
  }

  @Override
  public boolean available() {
    return true;
  }

  @Override
  public Optional<String> thought(BotQuestion question) {
    asked.add(question);
    return replies.apply(question);
  }
}
