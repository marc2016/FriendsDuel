package de.friendsduel.estimation;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class EstimationQuestionRulesTest {

  private static final EstimationQuestion ZUGSPITZE =
      new EstimationQuestion(
          "est-de-0001",
          "deutschland",
          "Wie hoch ist die Zugspitze in Metern?",
          2962,
          "Meter",
          "BKG",
          "zeitlos",
          "leicht");

  @Test
  void aCompleteQuestionIsValid() {
    assertThat(EstimationQuestionRules.violationsOf(ZUGSPITZE)).isEmpty();
  }

  @Test
  void aQuestionWithoutTextIsInvalid() {
    assertThat(EstimationQuestionRules.violationsOf(withQuestion(" ")))
        .containsExactly("Der Fragetext fehlt.");
  }

  @Test
  void aQuestionWithoutSourceIsInvalid() {
    var question =
        new EstimationQuestion(
            "est-de-0001", "deutschland", "Frage", 1, "Meter", "", "zeitlos", "leicht");
    assertThat(EstimationQuestionRules.violationsOf(question)).containsExactly("Die Quelle fehlt.");
  }

  @Test
  void aQuestionWithoutUnitOrAsOfIsInvalid() {
    var question =
        new EstimationQuestion("est-de-0001", "deutschland", "Frage", 1, "", "BKG", "", "leicht");
    assertThat(EstimationQuestionRules.violationsOf(question))
        .containsExactly("Die Einheit fehlt.", "Der Stand fehlt.");
  }

  @Test
  void aQuestionWithTheDifficultyExtremIsInvalid() {
    var question =
        new EstimationQuestion(
            "est-de-0001", "deutschland", "Frage", 1, "Meter", "BKG", "zeitlos", "extrem");
    assertThat(EstimationQuestionRules.violationsOf(question)).hasSize(1);
  }

  @Test
  void theRightNumbers2Point5MinusOneAndOneTrillionAreInvalid() {
    assertThat(EstimationQuestionRules.violationsOfAnswer(new BigDecimal("2.5"))).hasSize(1);
    assertThat(EstimationQuestionRules.violationsOfAnswer(new BigDecimal("-1"))).hasSize(1);
    assertThat(EstimationQuestionRules.violationsOfAnswer(new BigDecimal("1000000000000")))
        .hasSize(1);
    assertThat(
            EstimationQuestionRules.violationsOf(
                new EstimationQuestion(
                    "est-de-0001",
                    "deutschland",
                    "Frage",
                    -1,
                    "Meter",
                    "BKG",
                    "zeitlos",
                    "leicht")))
        .hasSize(1);
  }

  @Test
  void theRightNumbers0And999999999999AreValid() {
    assertThat(EstimationQuestionRules.violationsOfAnswer(BigDecimal.ZERO)).isEmpty();
    assertThat(EstimationQuestionRules.violationsOfAnswer(new BigDecimal("2962.0"))).isEmpty();
    assertThat(EstimationQuestionRules.violationsOfAnswer(new BigDecimal("999999999999")))
        .isEmpty();
  }

  private static EstimationQuestion withQuestion(String text) {
    return new EstimationQuestion(
        ZUGSPITZE.id(),
        ZUGSPITZE.pack(),
        text,
        ZUGSPITZE.answer(),
        ZUGSPITZE.unit(),
        ZUGSPITZE.source(),
        ZUGSPITZE.asOf(),
        ZUGSPITZE.difficulty());
  }
}
