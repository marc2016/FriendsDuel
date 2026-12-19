package de.friendsduel.round.drawingguess;

import static de.friendsduel.round.drawingguess.GuessJudge.Verdict.CORRECT;
import static de.friendsduel.round.drawingguess.GuessJudge.Verdict.NEAR;
import static de.friendsduel.round.drawingguess.GuessJudge.Verdict.WRONG;
import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.round.drawingguess.GuessJudge.Verdict;
import java.util.List;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class GuessJudgeTest {

  private static final DrawingTerm REDEWENDUNG =
      new DrawingTerm(
          "draw-re-0001",
          "redewendungen",
          "Tomaten auf den Augen haben",
          "schwer",
          List.of("Tomaten auf den Augen"),
          List.of());

  @ParameterizedTest
  @CsvSource({
    "Leuchtturm, CORRECT",
    "LEUCHTTURM, CORRECT",
    "der Leuchtturm, CORRECT",
    "Leuchttürme, CORRECT",
    "Leuchttuerme, CORRECT",
    "Leuchtfeuer, CORRECT",
    "Leuchturm, CORRECT",
    "Lecuhtturm, CORRECT",
    "großer Leuchtturm, CORRECT",
    "ein roter Leuchtturm am Meer, WRONG",
    "Turm, NEAR",
    "Rakete, NEAR",
    "Leuchtt, NEAR",
    "Haus, WRONG",
  })
  void judgesAGuessForTheLighthouse(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, Terms.LEUCHTTURM)).isEqualTo(verdict);
  }

  @ParameterizedTest
  @CsvSource({"Hund, CORRECT", "Hunde, CORRECT", "Hnud, WRONG", "Wolf, NEAR", "Mund, WRONG"})
  void shortTermsAllowNoTypo(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, Terms.HUND)).isEqualTo(verdict);
  }

  @ParameterizedTest
  @CsvSource({"Drachen, NEAR", "Drache, CORRECT"})
  void aStoredNearMissIsNeverRightEvenWithinTheTypos(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, Terms.DRACHE)).isEqualTo(verdict);
  }

  @ParameterizedTest
  @CsvSource({
    "'Tomaten auf den Augen haben!', CORRECT",
    "Tomaten auf den Augen, CORRECT",
    "Tomaten, NEAR",
    "Augen, NEAR",
  })
  void sayingsAreRecognisedLikeAnyOtherTerm(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, REDEWENDUNG)).isEqualTo(verdict);
  }

  @ParameterizedTest
  @CsvSource({"Hund Katze Leuchtturm Haus, WRONG", "Hund Leuchtturm Haus, CORRECT"})
  void aGuessContainingTheTermCountsWithAtMostTwoOtherWords(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, Terms.LEUCHTTURM)).isEqualTo(verdict);
  }

  @ParameterizedTest
  @CsvSource({"Leuchttrum, CORRECT"})
  void twoSwappedLettersCountAsOneTypo(String guess, Verdict verdict) {
    assertThat(GuessJudge.judge(guess, Terms.LEUCHTTURM)).isEqualTo(verdict);
    assertThat(WRONG).isNotEqualTo(CORRECT).isNotEqualTo(NEAR);
  }
}
