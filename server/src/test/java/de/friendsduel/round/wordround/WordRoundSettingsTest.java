package de.friendsduel.round.wordround;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class WordRoundSettingsTest {

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "0 | 5 |  90 |  40 | Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.",
        "6 | 5 |  90 |  40 | Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.",
        "3 | 2 |  90 |  40 | Die Zahl der Kategorien muss zwischen 3 und 6 liegen.",
        "3 | 7 |  90 |  40 | Die Zahl der Kategorien muss zwischen 3 und 6 liegen.",
        "3 | 5 |  29 |  40 | Die Zeit zum Schreiben muss zwischen 30 und 300 Sekunden liegen.",
        "3 | 5 | 301 |  40 | Die Zeit zum Schreiben muss zwischen 30 und 300 Sekunden liegen.",
        "3 | 5 |  90 |  14 | Die Zeit zum Prüfen muss zwischen 15 und 120 Sekunden liegen.",
        "3 | 5 |  90 | 121 | Die Zeit zum Prüfen muss zwischen 15 und 120 Sekunden liegen."
      })
  void invalidValuesAreRejectedWithAMessageNamingTheReason(
      int turns, int categories, int secondsToWrite, int secondsToCheck, String message) {
    assertThatThrownBy(() ->
            new WordRoundSettings(turns, categories, null, null, secondsToWrite, secondsToCheck))
        .isInstanceOf(RejectionException.class)
        .hasMessage(message);
  }

  @Test
  void packNameWithoutAPackIsRejected() {
    assertThatThrownBy(() -> new WordRoundSettings(3, 5, null, "Klassiker", 90, 40))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }
}
