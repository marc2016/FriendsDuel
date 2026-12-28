package de.friendsduel.room;

/** Whether the players rate every game with stars once it is over, and for how long they can. */
public record RatingSettings(boolean asked, int seconds) {

  public static final RatingSettings DEFAULT = new RatingSettings(false, 8);

  private static final int MIN_SECONDS = 5;
  private static final int MAX_SECONDS = 30;

  void check() {
    if (seconds < MIN_SECONDS || seconds > MAX_SECONDS) {
      throw new RejectionException(
          "Die Zeit zum Bewerten muss zwischen %d und %d Sekunden liegen."
              .formatted(MIN_SECONDS, MAX_SECONDS));
    }
  }
}
