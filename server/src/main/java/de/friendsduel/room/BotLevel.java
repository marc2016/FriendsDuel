package de.friendsduel.room;

/**
 * How well a bot plays: how often it knows the answer, how close it estimates and how quickly it
 * buzzes. A bot knows every solution of the content pack; its level decides how often it uses it.
 */
public enum BotLevel {
  EASY("Leicht", 0.35, 0.45, 1.6),
  MEDIUM("Mittel", 0.6, 0.2, 1.0),
  HARD("Schwer", 0.85, 0.06, 0.6);

  private final String displayName;
  private final double hitChance;
  private final double spread;
  private final double slowness;

  BotLevel(String displayName, double hitChance, double spread, double slowness) {
    this.displayName = displayName;
    this.hitChance = hitChance;
    this.spread = spread;
    this.slowness = slowness;
  }

  public String displayName() {
    return displayName;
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
