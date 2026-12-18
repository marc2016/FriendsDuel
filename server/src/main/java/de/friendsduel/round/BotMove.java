package de.friendsduel.round;

import java.time.Instant;

/**
 * What a bot does next in a round, and when: {@code at} lies on the time of the round. A round type
 * derives the move from its state alone, so that asking again for the same state gives the same
 * move; the platform carries it out once that moment has come, if the round still allows it.
 */
public record BotMove(RoundAction action, RoundInput input, Instant at) {

  public static BotMove buzz(Instant at) {
    return new BotMove(RoundAction.BUZZ, RoundInput.none(), at);
  }

  public static BotMove answer(String text, Instant at) {
    return new BotMove(RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  public static BotMove suggest(String text, Instant at) {
    return new BotMove(RoundAction.SUGGEST, new RoundInput(text, null), at);
  }
}
