package de.friendsduel.timeline;

import java.util.ArrayList;
import java.util.List;

/**
 * Picks the cards of a round so that their years do not lie too close to each other. The wished
 * distance shrinks only as far as needed to get enough cards.
 */
public final class TimelineDealer {

  private static final int[] YEARS_BETWEEN = {4, 2, 1, 0};

  private TimelineDealer() {}

  /** Up to {@code count} cards, preferably from the first list, each list in its order. */
  public static List<TimelineCard> deal(
      List<TimelineCard> preferred, List<TimelineCard> fillingUp, int count) {
    List<TimelineCard> dealt = new ArrayList<>();
    for (List<TimelineCard> cards : List.of(preferred, fillingUp)) {
      for (int between : YEARS_BETWEEN) {
        for (TimelineCard card : cards) {
          if (dealt.size() < count && !dealt.contains(card) && keepsAway(card, dealt, between)) {
            dealt.add(card);
          }
        }
      }
    }
    return List.copyOf(dealt);
  }

  private static boolean keepsAway(TimelineCard card, List<TimelineCard> dealt, int between) {
    return dealt.stream().allMatch(other -> Math.abs(other.year() - card.year()) >= between);
  }
}
