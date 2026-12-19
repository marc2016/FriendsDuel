package de.friendsduel.round;

import de.friendsduel.room.BotLevel;

/**
 * One question to the language model behind a thinking bot.
 *
 * @param level the bot's level, whose personality the model takes on
 * @param game the rules of the game as far as the bot needs them
 * @param situation what the bot sees right now and may know, nothing more
 * @param task what the bot is to answer, and in which form
 */
public record BotQuestion(BotLevel level, String game, String situation, String task) {

  /** The same question always gets the same reply, so the text itself is the key. */
  public String key() {
    return level.name() + "\n" + game + "\n" + situation + "\n" + task;
  }
}
