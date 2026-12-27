package de.friendsduel.quizcake;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class QuizQuestionRulesTest {

  private static final List<String> WRONG = List.of("Defiant", "Titan", "Enterprise");

  private static List<String> violationsOf(
      String question, String answer, List<String> wrong, String difficulty) {
    return QuizQuestionRules.violationsOf(
        new QuizQuestion("quiz-1", "star-trek", question, answer, wrong, difficulty));
  }

  @Test
  void aQuestionWithFourDifferentAnswersIsValid() {
    assertThat(violationsOf("Wie heißt das Schiff?", "Voyager", WRONG, "leicht")).isEmpty();
  }

  @Test
  void aQuestionNeedsTextsOfReadableLength() {
    assertThat(violationsOf(" ", "Voyager", WRONG, "leicht")).hasSize(1);
    assertThat(violationsOf("x".repeat(141), "Voyager", WRONG, "leicht")).hasSize(1);
    assertThat(violationsOf("Wie heißt das Schiff?", "x".repeat(46), WRONG, "leicht")).hasSize(1);
  }

  @Test
  void theAnswersMustBeThreeWrongOnesThatDifferFromEachOtherAndTheRightOne() {
    assertThat(violationsOf("Wie heißt es?", "Voyager", List.of("Titan", "Defiant"), "leicht"))
        .isNotEmpty();
    assertThat(
            violationsOf(
                "Wie heißt es?", "Voyager", List.of("voyager", "Titan", "Defiant"), "leicht"))
        .isNotEmpty();
  }

  @Test
  void theDifficultyMustBeKnown() {
    assertThat(violationsOf("Wie heißt das Schiff?", "Voyager", WRONG, "knifflig")).hasSize(1);
  }
}
