package de.friendsduel.room;

/**
 * How the games of the evening are chosen, as the room admin sets it: by whom, and for a vote of
 * the players by which method, for at most how many games, with how many votes each and for how
 * long.
 */
public record GameChoice(
    GameChooser chooser, VoteMethod method, int games, int votes, int seconds) {

  public static final GameChoice DEFAULT =
      new GameChoice(GameChooser.ADMIN, VoteMethod.MAJORITY, 3, 3, 60);

  private static final int MAX_GAMES = 10;
  private static final int MIN_VOTES = 2;
  private static final int MAX_VOTES = 5;
  private static final int MIN_SECONDS = 15;
  private static final int MAX_SECONDS = 300;

  boolean isByVote() {
    return chooser == GameChooser.PLAYERS;
  }

  public int votesPerPlayer() {
    return method.hasSeveralVotes() ? votes : 1;
  }

  void check() {
    if (chooser == null || method == null) {
      throw new RejectionException("Diese Einstellung gibt es nicht.");
    }
    requireBetween(games, 1, MAX_GAMES, "Die Zahl der Spiele muss zwischen %d und %d liegen.");
    requireBetween(
        votes,
        MIN_VOTES,
        MAX_VOTES,
        "Die Zahl der Stimmen pro Person muss zwischen %d und %d liegen.");
    requireBetween(
        seconds,
        MIN_SECONDS,
        MAX_SECONDS,
        "Die Zeit zum Abstimmen muss zwischen %d und %d Sekunden liegen.");
  }

  private static void requireBetween(int value, int lowest, int highest, String message) {
    if (value < lowest || value > highest) {
      throw new RejectionException(message.formatted(lowest, highest));
    }
  }
}
