package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import org.jspecify.annotations.Nullable;

/**
 * One question to the language model behind a thinking bot.
 *
 * @param level the bot's level, whose personality the model takes on
 * @param game the rules of the game as far as the bot needs them
 * @param situation what the bot sees right now and may know, nothing more
 * @param task what the bot is to answer, and in which form
 * @param longestReply how many characters the reply may have; a longer one is dropped
 * @param picture what the bot sees, for models that can look at pictures
 */
public record BotQuestion(
    BotLevel level,
    String game,
    String situation,
    String task,
    int longestReply,
    @Nullable BotPicture picture) {

  private static final int A_FEW_LINES = 400;

  public BotQuestion(BotLevel level, String game, String situation, String task) {
    this(level, game, situation, task, A_FEW_LINES, null);
  }

  public BotQuestion withLongestReply(int characters) {
    return new BotQuestion(level, game, situation, task, characters, picture);
  }

  public BotQuestion showing(BotPicture shown) {
    return new BotQuestion(level, game, situation, task, longestReply, shown);
  }

  /** The same question always gets the same reply, so the text itself is the key. */
  public String key() {
    String words = level.name() + "\n" + game + "\n" + situation + "\n" + task;
    return picture == null ? words : words + "\n" + picture.key();
  }
}
