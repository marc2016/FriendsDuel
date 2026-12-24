package de.friendsduel.round.timeline;

import de.friendsduel.timeline.TimelineCard;
import de.friendsduel.timeline.TimelineCatalog;
import de.friendsduel.timeline.TimelinePack;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** Deals exactly the cards a test has planned, in their order. */
final class PlannedTimelineCatalog implements TimelineCatalog {

  private final List<TimelineCard> cards;
  private final List<String> played = new ArrayList<>();

  /** One card for each year, named after it. */
  PlannedTimelineCatalog(int... years) {
    cards = new ArrayList<>();
    for (int year : years) {
      cards.add(card("zeit-%d".formatted(cards.size() + 1), year));
    }
  }

  static TimelineCard card(String id, int year) {
    return new TimelineCard(
        id,
        "musik",
        "Karte " + id,
        "erschienen",
        year,
        false,
        "Der Satz zu " + id,
        "Quelle zu " + id,
        "note");
  }

  List<String> played() {
    return played;
  }

  @Override
  public List<TimelinePack> packs() {
    return cards.isEmpty() ? List.of() : allPacks();
  }

  @Override
  public List<TimelinePack> allPacks() {
    return List.of(new TimelinePack("musik", "Musik", cards.size()));
  }

  @Override
  public List<TimelineCard> deal(Optional<String> pack, int count) {
    return cards.stream().limit(count).toList();
  }

  @Override
  public void markPlayed(String cardId) {
    played.add(cardId);
  }
}
