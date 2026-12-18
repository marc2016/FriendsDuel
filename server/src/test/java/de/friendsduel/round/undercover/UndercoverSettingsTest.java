package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class UndercoverSettingsTest {

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "0|2|30|45|20|Die Zahl der Wortpaare muss zwischen 1 und 5 liegen.",
        "6|2|30|45|20|Die Zahl der Wortpaare muss zwischen 1 und 5 liegen.",
        "2|0|30|45|20|Die Zahl der Hinweisrunden muss zwischen 1 und 3 liegen.",
        "2|4|30|45|20|Die Zahl der Hinweisrunden muss zwischen 1 und 3 liegen.",
        "2|2|9|45|20|Die Zeit je Hinweis muss zwischen 10 und 90 Sekunden liegen.",
        "2|2|91|45|20|Die Zeit je Hinweis muss zwischen 10 und 90 Sekunden liegen.",
        "2|2|30|14|20|Die Zeit zum Abstimmen muss zwischen 15 und 120 Sekunden liegen.",
        "2|2|30|121|20|Die Zeit zum Abstimmen muss zwischen 15 und 120 Sekunden liegen.",
        "2|2|30|45|0|Die Punkte je Wortpaar müssen zwischen 1 und 100 liegen.",
        "2|2|30|45|101|Die Punkte je Wortpaar müssen zwischen 1 und 100 liegen."
      })
  void valuesOutsideTheLimitsAreRejectedWithTheReason(
      int pairs, int clueRounds, int secondsPerClue, int secondsToVote, int points, String reason) {
    assertThatThrownBy(() ->
            new UndercoverSettings(
                pairs, null, null, clueRounds, secondsPerClue, secondsToVote, points))
        .isInstanceOf(RejectionException.class)
        .hasMessage(reason);
  }

  @Test
  void aPackNameWithoutAPackIsRejected() {
    assertThatThrownBy(() -> new UndercoverSettings(2, null, "Essen & Trinken", 2, 30, 45, 20))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void theLimitsThemselvesAreAllowed() {
    assertThat(new UndercoverSettings(1, null, null, 1, 10, 15, 1).pairs()).isEqualTo(1);
    assertThat(new UndercoverSettings(5, "a", "A", 3, 90, 120, 100).points()).isEqualTo(100);
  }
}
