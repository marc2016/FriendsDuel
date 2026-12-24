package de.friendsduel.room;

import org.jspecify.annotations.Nullable;

/**
 * How well a bot plays: how often it knows the answer, how close it estimates and how quickly it
 * buzzes. A bot knows every solution of the content pack; its level decides how often it uses it.
 *
 * <p>The levels with a personality are thinking bots: a language model behind them writes
 * questions, clues, bluffs and answers in the games of language and imagination and draws, see
 * {@link de.friendsduel.round.BotMind}. In the other games they play like a rule-based bot.
 */
public enum BotLevel {
  EASY("Leicht", 0.35, 0.45, 1.6, null),
  MEDIUM("Mittel", 0.6, 0.2, 1.0, null),
  HARD("Schwer", 0.85, 0.06, 0.6, null),
  QUIZ_ACE(
      "KI · Quiz-Ass",
      0.85,
      0.06,
      0.8,
      "Du spielst ernst, konzentriert und stark und willst gewinnen. Du antwortest knapp und klug."),
  JOKER(
      "KI · Spaßvogel",
      0.6,
      0.2,
      1.0,
      "Du bist ein gut gelaunter Spaßvogel: freche, lustige, aber immer freundliche Antworten."),
  BLUFFER(
      "KI · Bluffer",
      0.7,
      0.15,
      1.0,
      "Du bist ein geschickter Bluffer: Du täuschst gern, bleibst unauffällig und lässt dir nichts"
          + " anmerken.");

  private final String displayName;
  private final double hitChance;
  private final double spread;
  private final double slowness;
  private final @Nullable String personality;

  BotLevel(
      String displayName,
      double hitChance,
      double spread,
      double slowness,
      @Nullable String personality) {
    this.displayName = displayName;
    this.hitChance = hitChance;
    this.spread = spread;
    this.slowness = slowness;
    this.personality = personality;
  }

  public String displayName() {
    return displayName;
  }

  /** Whether a language model thinks for this bot. */
  public boolean thinks() {
    return personality != null;
  }

  /** How the bot plays, told to the language model; empty for a rule-based bot. */
  public String personality() {
    return personality == null ? "" : personality;
  }

  /** The chance that the bot names a right answer when it has to answer. */
  public double hitChance() {
    return hitChance;
  }

  /** How far an estimate of the bot lies from the right number, as a share of it at most. */
  public double spread() {
    return spread;
  }

  /** The factor on every delay of the bot: below 1 it acts faster than a medium bot. */
  public double slowness() {
    return slowness;
  }
}
