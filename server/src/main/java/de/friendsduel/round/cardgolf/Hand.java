package de.friendsduel.round.cardgolf;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.Random;

/**
 * The five cards of a player. A played card leaves its place empty, and only once all five are
 * played does the next hand come, from hole to hole.
 *
 * @param number the first hand of the round is 1
 * @param cards the number on each card, 0 for one that has been played
 */
record Hand(int number, List<Integer> cards) {

  static final int SIZE = 5;
  static final int HIGHEST_CARD = 6;

  /** What the cards of every hand add up to, so that none is stronger than another. */
  static final int SUM = 15;

  private static final int PLAYED = 0;
  private static final int MOST_OF_A_KIND = 2;

  static Hand dealt(long seed, String player, int number) {
    Random random = new Random(Objects.hash(seed, player, number) * 0x9e3779b97f4a7c15L);
    List<Integer> cards;
    do {
      cards = random.ints(SIZE, 1, HIGHEST_CARD + 1).boxed().toList();
    } while (!isFair(cards));
    return new Hand(number, cards);
  }

  private static boolean isFair(List<Integer> cards) {
    return cards.stream().mapToInt(Integer::intValue).sum() == SUM
        && cards.stream().allMatch(card -> Collections.frequency(cards, card) <= MOST_OF_A_KIND);
  }

  boolean holds(int place) {
    return place >= 0 && place < cards.size() && cards.get(place) != PLAYED;
  }

  Hand without(int place) {
    List<Integer> left = new ArrayList<>(cards);
    left.set(place, PLAYED);
    return new Hand(number, List.copyOf(left));
  }

  int left() {
    return (int) cards.stream().filter(card -> card != PLAYED).count();
  }
}
