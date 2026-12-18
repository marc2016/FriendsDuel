package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class WhoAmISettingsTest {

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "1|60|20|15|5|3|Die Zahl der Fragen je Spieler muss zwischen 2 und 15 liegen.",
        "16|60|20|15|5|3|Die Zahl der Fragen je Spieler muss zwischen 2 und 15 liegen.",
        "5|19|20|15|5|3|Die Zeit je Zug muss zwischen 20 und 180 Sekunden liegen.",
        "5|181|20|15|5|3|Die Zeit je Zug muss zwischen 20 und 180 Sekunden liegen.",
        "5|60|9|15|5|3|Die Zeit je Abstimmung muss zwischen 10 und 60 Sekunden liegen.",
        "5|60|61|15|5|3|Die Zeit je Abstimmung muss zwischen 10 und 60 Sekunden liegen.",
        "5|60|20|4|5|3|Die Höchstdauer muss zwischen 5 und 60 Minuten liegen.",
        "5|60|20|61|5|3|Die Höchstdauer muss zwischen 5 und 60 Minuten liegen.",
        "5|60|20|15|-1|3|Die Grundpunkte müssen zwischen 0 und 50 liegen.",
        "5|60|20|15|51|3|Die Grundpunkte müssen zwischen 0 und 50 liegen.",
        "5|60|20|15|5|-1|Die Punkte je übriger Frage müssen zwischen 0 und 20 liegen.",
        "5|60|20|15|5|21|Die Punkte je übriger Frage müssen zwischen 0 und 20 liegen."
      })
  void valuesOutsideTheLimitsAreRejectedWithTheReason(
      int questionsPerPlayer,
      int secondsPerTurn,
      int secondsToVote,
      int maxMinutes,
      int basePoints,
      int pointsPerSpareQuestion,
      String reason) {
    assertThatThrownBy(() ->
            new WhoAmISettings(
                null,
                null,
                questionsPerPlayer,
                secondsPerTurn,
                secondsToVote,
                maxMinutes,
                basePoints,
                pointsPerSpareQuestion))
        .isInstanceOf(RejectionException.class)
        .hasMessage(reason);
  }

  @Test
  void noBasePointsTogetherWithNoPointsPerSpareQuestionAreRejected() {
    assertThatThrownBy(() -> new WhoAmISettings(null, null, 5, 60, 20, 15, 0, 0))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Ein richtiger Tipp muss Punkte bringen.");
  }
}
