package de.friendsduel.majority;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class MajorityQuestionRulesTest {

  @Test
  void questionsWithExactly5AnswersWithoutFormsAndExactly10AnswersWith8FormsEachAreValid() {
    var fiveWithoutForms = questionWith(answersWithForms(0, 30, 25, 20, 15, 10));
    var tenWith8Forms = questionWith(answersWithForms(8, 19, 16, 13, 11, 10, 9, 7, 6, 5, 4));

    assertThat(MajorityQuestionRules.violationsOf(fiveWithoutForms)).isEmpty();
    assertThat(MajorityQuestionRules.violationsOf(tenWith8Forms)).isEmpty();
  }

  @Test
  void aQuestionWith4AnswersIsInvalid() {
    var question = questionWith(answersWithForms(0, 40, 30, 20, 10));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Die Frage hat 4 wahrscheinliche Antworten, erlaubt sind 5 bis 10.");
  }

  @Test
  void aQuestionWith11AnswersIsInvalid() {
    var question = questionWith(answersWithForms(0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 5, 5));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Die Frage hat 11 wahrscheinliche Antworten, erlaubt sind 5 bis 10.");
  }

  @Test
  void aQuestionWithAnAnswerWith9FormsIsInvalid() {
    var nineForms =
        new LikelyAnswer(
            "Milch",
            30,
            List.of(
                "Vollmilch",
                "H-Milch",
                "Milchtüte",
                "Kuhmilch",
                "Frischmilch",
                "Magermilch",
                "Hafermilch",
                "Sojamilch",
                "Ziegenmilch"));
    var question = questionWith(withFirst(nineForms, answersWithForms(0, 25, 20, 15, 10)));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Antwort 1 hat 9 Formen, erlaubt sind höchstens 8.");
  }

  @Test
  void aQuestionWithAnEmptyFormIsInvalid() {
    var emptyForm = new LikelyAnswer("Milch", 30, List.of("Vollmilch", " "));
    var question = questionWith(withFirst(emptyForm, answersWithForms(0, 25, 20, 15, 10)));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Antwort 1 hat eine leere Form.");
  }

  @Test
  void aQuestionWithRisingSharesIsInvalid() {
    var question = questionWith(answersWithForms(0, 30, 20, 25, 15, 10));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Antwort 3 hat einen größeren Anteil als die Antwort davor.");
  }

  @Test
  void aQuestionWithSharesOver100TogetherIsInvalid() {
    var question = questionWith(answersWithForms(0, 30, 25, 20, 15, 11));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Die Anteile ergeben zusammen 101, erlaubt sind höchstens 100.");
  }

  @Test
  void aQuestionWithAnEmptyQuestionTextIsInvalid() {
    var question =
        new MajorityQuestion(
            "maj-al-0001", "alltag", " ", "mittel", answersWithForms(0, 30, 25, 20, 15, 10));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Der Fragetext fehlt.");
  }

  @Test
  void aQuestionWithoutAnIdIsInvalid() {
    var question =
        new MajorityQuestion(
            "", "alltag", "Nenne ein Haustier.", "mittel", answersWithForms(0, 30, 25, 20, 15, 10));

    assertThat(MajorityQuestionRules.violationsOf(question)).containsExactly("Die Kennung fehlt.");
  }

  @Test
  void aQuestionWithADifficultyOtherThanLeichtMittelOrSchwerIsInvalid() {
    var question =
        new MajorityQuestion(
            "maj-al-0001",
            "alltag",
            "Nenne ein Haustier.",
            "einfach",
            answersWithForms(0, 30, 25, 20, 15, 10));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly(
            "Die Schwierigkeit „einfach“ gibt es nicht, erlaubt sind leicht, mittel und schwer.");
  }

  @Test
  void aQuestionWithAnAnswerWithoutTextIsInvalid() {
    var withoutText = new LikelyAnswer(" ", 30, List.of());
    var question = questionWith(withFirst(withoutText, answersWithForms(0, 25, 20, 15, 10)));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Antwort 1 hat keinen Text.");
  }

  @Test
  void aQuestionWithAnAnswerWithAShareOf0IsInvalid() {
    var question = questionWith(answersWithForms(0, 30, 25, 20, 15, 0));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("Antwort 5 hat den Anteil 0, erlaubt sind 1 bis 100.");
  }

  @Test
  void aQuestionWithAnAnswerWithAShareOf101IsInvalid() {
    var question = questionWith(answersWithForms(0, 101, 4, 3, 2, 1));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .contains("Antwort 1 hat den Anteil 101, erlaubt sind 1 bis 100.");
  }

  @Test
  void aQuestionWithHundAsTextOfOneAnswerAndDerHundAsFormOfAnotherIsInvalid() {
    var question =
        questionWith(
            List.of(
                new LikelyAnswer("Hund", 40, List.of("Hündchen")),
                new LikelyAnswer("Katze", 30, List.of("der hund")),
                new LikelyAnswer("Hamster", 10, List.of()),
                new LikelyAnswer("Kaninchen", 10, List.of()),
                new LikelyAnswer("Wellensittich", 5, List.of())));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("„der hund“ bei Antwort 2 kommt schon bei Antwort 1 vor.");
  }

  @Test
  void aQuestionWithTheFormMilchForTheAnswerMilchIsInvalid() {
    var milch = new LikelyAnswer("Milch", 30, List.of("Vollmilch", "MILCH"));
    var question = questionWith(withFirst(milch, answersWithForms(0, 25, 20, 15, 10)));

    assertThat(MajorityQuestionRules.violationsOf(question))
        .containsExactly("„MILCH“ bei Antwort 1 kommt schon bei Antwort 1 vor.");
  }

  private static List<LikelyAnswer> withFirst(LikelyAnswer first, List<LikelyAnswer> rest) {
    return Stream.concat(Stream.of(first), rest.stream()).toList();
  }

  private static MajorityQuestion questionWith(List<LikelyAnswer> likelyAnswers) {
    return new MajorityQuestion(
        "maj-al-0001",
        "alltag",
        "Nenne etwas, das man im Kühlschrank hat.",
        "mittel",
        likelyAnswers);
  }

  private static List<LikelyAnswer> answersWithForms(int forms, int... shares) {
    return IntStream.range(0, shares.length)
        .mapToObj(index ->
            new LikelyAnswer(
                "Antwort " + (index + 1),
                shares[index],
                IntStream.rangeClosed(1, forms)
                    .mapToObj(form -> "Antwort %d Form %d".formatted(index + 1, form))
                    .toList()))
        .toList();
  }
}
