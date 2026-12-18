package de.friendsduel.bluff;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class BluffMatcherTest {

  @ParameterizedTest
  @CsvSource({
    "Saugglocke, saugglocke",
    "Saugglocke, die Saugglocke",
    "Saugglocke, Saug-Glocke!",
    "Pümpel, Puempel",
    "Nîmes, Nimes",
    "Saugglocke, Saugglocken",
    "Saugglocke, Sauglgocke",
    "Kapstachelbeere, Kapstachelbere",
    "Kapstachelbeere, Kapstachelbeeren",
    "Kapstachelbeere, Kapstachlbeere!",
    "Tapete, Tapeten",
    "eine Ziege, Ziege"
  })
  void answersThatAreEvenedOutEqualOrWithinTheTyposAreNearlyEqual(String one, String other) {
    assertThat(BluffMatcher.nearlyEqual(one, other)).isTrue();
    assertThat(BluffMatcher.nearlyEqual(other, one)).isTrue();
  }

  @ParameterizedTest
  @CsvSource({
    "Hund, Hut",
    "Bart, Bärte",
    "Kater, Kader!s",
    "Tapete, Tapetenx",
    "Kapstachelbeere, Kapstachelbeerensaft",
    "Bierkrug, Ofenhaken"
  })
  void shortAnswersMustBeEqualAndLongerOnesCloseEnough(String one, String other) {
    assertThat(BluffMatcher.nearlyEqual(one, other)).isFalse();
  }
}
