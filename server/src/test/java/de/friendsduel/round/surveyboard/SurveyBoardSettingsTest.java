package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class SurveyBoardSettingsTest {

  @ParameterizedTest
  @ValueSource(ints = {0, 11})
  void numberOfQuestionsOutside1To10IsRejected(int questions) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(questions, null, null, null, 15, 25, 40, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Fragen muss zwischen 1 und 10 liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {4, 301})
  void timeLimitForBuzzingOutside5To300SecondsIsRejected(int seconds) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, null, null, seconds, 25, 40, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Zeitlimit fürs Buzzern muss zwischen 5 und 300 Sekunden liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {4, 301})
  void timeLimitForAnsweringInTheFaceoffOutside5To300SecondsIsRejected(int seconds) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, null, null, 15, seconds, 40, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage(
            "Das Zeitlimit für die Antwort im Duell muss zwischen 5 und 300 Sekunden liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {4, 301})
  void timeLimitForATurnInTheTeamGameOutside5To300SecondsIsRejected(int seconds) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, null, null, 15, 25, seconds, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage(
            "Das Zeitlimit für einen Zug im Teamspiel muss zwischen 5 und 300 Sekunden liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {4, 301})
  void timeLimitForStealingOutside5To300SecondsIsRejected(int seconds) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, null, null, 15, 25, 40, seconds, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Zeitlimit fürs Klauen muss zwischen 5 und 300 Sekunden liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {2, 9})
  void numberOfAnswersOnTheBoardOutside3To8IsRejected(int boardSize) {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, null, boardSize, 15, 25, 40, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Antworten auf dem Brett muss zwischen 3 und 8 liegen.");
  }

  @Test
  void categoryNameWithoutACategoryIsRejected() {
    assertThatThrownBy(
            () -> new SurveyBoardSettings(3, null, "IT & Nerdkram", null, 15, 25, 40, 60, true))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Kategorie gibt es nicht.");
  }
}
