package de.friendsduel.round.alienalarm;

/** What an attacker can do besides sending aliens. It works at once. */
public enum AlienPower {
  /** All aliens of the attacker are twice as fast for a moment. */
  TURBO(10),
  /** The laser nearest to the side of the attacker fails for a moment. */
  STOERUNG(18);

  private final int price;

  AlienPower(int price) {
    this.price = price;
  }

  int price() {
    return price;
  }
}
