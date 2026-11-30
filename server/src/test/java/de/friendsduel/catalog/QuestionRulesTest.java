package de.friendsduel.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class QuestionRulesTest {

  @Test
  void aQuestionAtTheLowerLimitsOfTheRulesIsValid() {
    var question =
        questionWith(
            answerWithSynonyms("a1", 30, 2),
            answerWithSynonyms("a2", 15, 2),
            answerWithSynonyms("a3", 15, 2),
            answerWithSynonyms("a4", 6, 2),
            answerWithSynonyms("a5", 4, 2));

    assertThat(QuestionRules.violationsOf(question)).isEmpty();
  }

  @Test
  void aQuestionAtTheUpperLimitsOfTheRulesIsValid() {
    var question =
        questionWith(
            answerWithSynonyms("a1", 25, 6),
            answerWithSynonyms("a2", 20, 6),
            answerWithSynonyms("a3", 15, 6),
            answerWithSynonyms("a4", 12, 6),
            answerWithSynonyms("a5", 10, 6),
            answerWithSynonyms("a6", 8, 6),
            answerWithSynonyms("a7", 6, 6),
            answerWithSynonyms("a8", 4, 6));

    assertThat(QuestionRules.violationsOf(question)).isEmpty();
  }

  @Test
  void aQuestionWithFourAnswersIsInvalid() {
    var question =
        questionWith(answer("a1", 25), answer("a2", 20), answer("a3", 15), answer("a4", 10));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Die Frage hat 4 Antworten, erlaubt sind 5 bis 8.");
  }

  @Test
  void aQuestionWithNineAnswersIsInvalid() {
    var question =
        questionWith(
            answer("a1", 20),
            answer("a2", 15),
            answer("a3", 12),
            answer("a4", 10),
            answer("a5", 9),
            answer("a6", 8),
            answer("a7", 7),
            answer("a8", 5),
            answer("a9", 4));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Die Frage hat 9 Antworten, erlaubt sind 5 bis 8.");
  }

  @Test
  void aQuestionWithRisingPointsIsInvalid() {
    var question =
        questionWith(
            answer("a1", 20),
            answer("a2", 25),
            answer("a3", 10),
            answer("a4", 10),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 2 hat mehr Punkte als die Antwort davor.");
  }

  @Test
  void aQuestionWithAnAnswerOfZeroPointsIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            answer("a2", 20),
            answer("a3", 10),
            answer("a4", 10),
            answer("a5", 0));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 5 hat 0 Punkte, erlaubt ist eine positive ganze Zahl.");
  }

  @Test
  void aQuestionWithAnAnswerWithOnlyOneSynonymIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            answer("a2", 20),
            answerWithSynonyms("a3", 10, 1),
            answer("a4", 10),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 3 braucht 2 bis 6 Synonyme und hat 1.");
  }

  @Test
  void aQuestionWithAnAnswerWithSevenSynonymsIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            answer("a2", 20),
            answer("a3", 10),
            answerWithSynonyms("a4", 10, 7),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 4 braucht 2 bis 6 Synonyme und hat 7.");
  }

  @Test
  void aQuestionWithTheSameAnswerIdTwiceIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            answer("a2", 20),
            answer("a3", 10),
            answer("a2", 10),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Die Antwortkennung „a2“ kommt doppelt vor.");
  }

  @Test
  void aQuestionWithAnEmptyTextIsInvalid() {
    var question = new CatalogQuestion("q0001", "alltag", "", validAnswers());

    assertThat(QuestionRules.violationsOf(question)).containsExactly("Der Fragetext fehlt.");
  }

  @Test
  void aQuestionWithAPointSumOf69IsInvalid() {
    var question =
        questionWith(
            answer("a1", 30), answer("a2", 20), answer("a3", 10), answer("a4", 5), answer("a5", 4));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Die Punktesumme 69 liegt nicht zwischen 70 und 100.");
  }

  @Test
  void aQuestionWithAPointSumOf101IsInvalid() {
    var question =
        questionWith(
            answer("a1", 40),
            answer("a2", 25),
            answer("a3", 16),
            answer("a4", 10),
            answer("a5", 10));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Die Punktesumme 101 liegt nicht zwischen 70 und 100.");
  }

  @Test
  void aQuestionWithAnEmptyIdIsInvalid() {
    var question = new CatalogQuestion("", "alltag", "Nenne etwas Rundes.", validAnswers());

    assertThat(QuestionRules.violationsOf(question)).containsExactly("Die Kennung fehlt.");
  }

  @Test
  void aQuestionWithAnEmptyAnswerIdIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            new CatalogAnswer("", "Ball", 20, List.of("Kugel", "Murmel")),
            answer("a3", 10),
            answer("a4", 10),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 2 hat keine Antwortkennung.");
  }

  @Test
  void aQuestionWithAnEmptyAnswerTextIsInvalid() {
    var question =
        questionWith(
            answer("a1", 30),
            answer("a2", 20),
            answer("a3", 10),
            new CatalogAnswer("a4", "", 10, List.of("Kugel", "Murmel")),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 4 hat keinen Antworttext.");
  }

  @Test
  void aQuestionWithAnEmptySynonymIsInvalid() {
    var question =
        questionWith(
            new CatalogAnswer("a1", "Ball", 30, List.of("Kugel", "")),
            answer("a2", 20),
            answer("a3", 10),
            answer("a4", 10),
            answer("a5", 5));

    assertThat(QuestionRules.violationsOf(question))
        .containsExactly("Antwort 1 hat ein leeres Synonym.");
  }

  private static List<CatalogAnswer> validAnswers() {
    return List.of(
        answer("a1", 30), answer("a2", 20), answer("a3", 10), answer("a4", 10), answer("a5", 5));
  }

  private static CatalogQuestion questionWith(CatalogAnswer... answers) {
    return new CatalogQuestion(
        "q0001", "alltag", "Nenne etwas, das man morgens als Erstes macht.", List.of(answers));
  }

  private static CatalogAnswer answer(String id, int points) {
    return answerWithSynonyms(id, points, 2);
  }

  private static CatalogAnswer answerWithSynonyms(String id, int points, int synonyms) {
    return new CatalogAnswer(
        id,
        "Antwort " + id,
        points,
        IntStream.rangeClosed(1, synonyms).mapToObj(number -> id + " Synonym " + number).toList());
  }
}
