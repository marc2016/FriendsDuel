package de.friendsduel.round.cardgolf;

import java.util.stream.IntStream;

/** What a ball lies on, which decides how far a card carries it. */
enum Ground {
  FAIRWAY('F'),
  ROUGH('R'),
  BUNKER('B'),
  GREEN('G');

  private final char letter;

  Ground(char letter) {
    this.letter = letter;
  }

  static Ground of(char letter) {
    for (Ground ground : values()) {
      if (ground.letter == letter) {
        return ground;
      }
    }
    throw new IllegalArgumentException("Unknown ground: " + letter);
  }

  /**
   * How many fields the card flies from here, without the nudge by one field that every card can do
   * everywhere.
   */
  IntStream distancesOf(int card) {
    return switch (this) {
      case FAIRWAY -> IntStream.of(card);
      case ROUGH -> IntStream.of(Math.max(1, card - 1));
      case BUNKER -> IntStream.of((card + 1) / 2);
      case GREEN -> IntStream.rangeClosed(1, card);
    };
  }
}
