package de.friendsduel.timeline;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class TimelineDealerTest {

  @Test
  void cardsCloseToAnEarlierOneAreLeftOutAsLongAsThereAreEnoughOthers() {
    assertThat(TimelineDealer.deal(cards(1980, 1981, 1983, 1984, 1990), List.of(), 3))
        .extracting(TimelineCard::year)
        .containsExactly(1980, 1984, 1990);
  }

  @Test
  void withTooFewCardsTheYearsMayLieCloserTogether() {
    assertThat(TimelineDealer.deal(cards(1980, 1981, 1980, 1990), List.of(), 4))
        .extracting(TimelineCard::year)
        .containsExactly(1980, 1990, 1981, 1980);
  }

  @Test
  void otherPacksOnlyFillUpWhatThePreferredOneLacks() {
    assertThat(TimelineDealer.deal(cards(1980, 1981), cards(1950, 1960), 3))
        .extracting(TimelineCard::year)
        .containsExactly(1980, 1981, 1950);
  }

  private static List<TimelineCard> cards(int... years) {
    return Arrays.stream(years)
        .mapToObj(year ->
            new TimelineCard(
                "zeit-" + System.nanoTime(), "musik", "T", "E", year, false, "F", "Q", "note"))
        .toList();
  }
}
