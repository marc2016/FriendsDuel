package de.friendsduel.round.taboo;

import de.friendsduel.room.Team;
import java.util.List;

/** The result of the turn before. */
public record TabooPreviousTurn(
    Team team, String explainer, int points, List<TabooDoneCard> cards) {

  public TabooPreviousTurn {
    cards = List.copyOf(cards);
  }
}
