package de.friendsduel.round;

import java.util.Optional;

/**
 * The language model behind thinking bots. A round type asks it for a question, a clue or words
 * from its {@link #thought(BotQuestion)} inside {@link RoundType#thinkingBotMove}: the first call
 * sends the question, every later call with the same question gives the reply once it has come.
 * While the reply is out, after it failed, without a model or over the daily limit, the answer is
 * empty; the round type then moves like a rule-based bot or lets the bot sit the turn out, so that
 * no round waits for the model.
 *
 * <p>Once a reply arrives, the platform asks every bot of the running rounds for its move again.
 */
public interface BotMind {

  /** Whether a language model is set up and switched on, so that thinking bots can be added. */
  boolean available();

  /** The checked reply to this question, once it has come; empty until then or without one. */
  Optional<String> thought(BotQuestion question);

  /** A mind that never thinks, for tests and rooms without a language model. */
  BotMind NONE =
      new BotMind() {
        @Override
        public boolean available() {
          return false;
        }

        @Override
        public Optional<String> thought(BotQuestion question) {
          return Optional.empty();
        }
      };
}
