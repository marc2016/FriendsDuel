package de.friendsduel.timeline;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class TimelineCardRulesTest {

  @Test
  void aCompleteCardBreaksNoRule() {
    assertThat(TimelineCardRules.violationsOf(card("Farbfernsehen", 1967))).isEmpty();
    assertThat(TimelineCardRules.violationsOf(card("Große Pyramide", -2580))).isEmpty();
  }

  @Test
  void aMissingOrTooLongTitleIsNamed() {
    assertThat(TimelineCardRules.violationsOf(card(" ", 1967))).containsExactly("Der Titel fehlt.");
    assertThat(TimelineCardRules.violationsOf(card("x".repeat(41), 1967)))
        .containsExactly("Der Titel hat mehr als 40 Zeichen.");
  }

  @Test
  void theYearZeroAndYearsFarAwayAreNotPossible() {
    for (int year : new int[] {0, -5_001, 2_101}) {
      assertThat(TimelineCardRules.violationsOf(card("Farbfernsehen", year)))
          .containsExactly("Das Jahr %d ist nicht möglich.".formatted(year));
    }
  }

  private static TimelineCard card(String title, int year) {
    return new TimelineCard(
        "zeit-1", "filme", title, "Start", year, false, "Ein Satz.", "Wikipedia: X", "tv");
  }
}
