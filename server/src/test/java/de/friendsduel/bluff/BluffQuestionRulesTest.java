package de.friendsduel.bluff;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class BluffQuestionRulesTest {

  static final BluffQuestion POEMPEL =
      new BluffQuestion(
          "bl-sp-0001",
          "sprache",
          "Was ist ein „Pömpel“?",
          "Saugglocke",
          List.of("Pümpel"),
          List.of("Bierkrug", "Ofenhaken", "Seemannsknoten", "Kinderkreisel"),
          "Duden online",
          "leicht");

  private static BluffQuestion with(
      String question,
      String answer,
      List<String> variants,
      List<String> decoys,
      String source,
      String difficulty) {
    return new BluffQuestion(
        "bl-sp-0001", "sprache", question, answer, variants, decoys, source, difficulty);
  }

  private static final List<String> WORDS =
      List.of(
          "Apfel",
          "Birne",
          "Kirsche",
          "Dattel",
          "Erdbeere",
          "Feige",
          "Gurke",
          "Himbeere",
          "Ingwer",
          "Johannisbeere",
          "Kiwi",
          "Limette",
          "Mango",
          "Nektarine",
          "Olive",
          "Pflaume",
          "Quitte",
          "Rhabarber");

  private static List<String> words(String kind, int count) {
    return (kind.equals("Form") ? WORDS.subList(0, 9) : WORDS.subList(9, 18)).subList(0, count);
  }

  @Test
  void aQuestionWithoutFormsAnd4DecoysAndOneWith8FormsAnd8DecoysAreValid() {
    assertThat(BluffQuestionRules.violationsOf(POEMPEL)).isEmpty();
    assertThat(
            BluffQuestionRules.violationsOf(
                with("Frage?", "Saugglocke", List.of(), POEMPEL.decoys(), "Duden", "leicht")))
        .isEmpty();
    assertThat(
            BluffQuestionRules.violationsOf(
                with(
                    "Frage?",
                    "Saugglocke",
                    words("Form", 8),
                    words("Köder", 8),
                    "Duden",
                    "schwer")))
        .isEmpty();
  }

  static Stream<Arguments> broken() {
    List<String> four = POEMPEL.decoys();
    return Stream.of(
        Arguments.of(with("", "Saugglocke", List.of(), four, "Duden", "leicht")),
        Arguments.of(with("Frage?", "Saugglocke", List.of(), four, "", "leicht")),
        Arguments.of(
            with("Frage?", "Saugglocke", List.of(), four.subList(0, 3), "Duden", "leicht")),
        Arguments.of(with("Frage?", "Saugglocke", List.of(), words("Köder", 9), "Duden", "leicht")),
        Arguments.of(with("Frage?", "Saugglocke", words("Form", 9), four, "Duden", "leicht")),
        Arguments.of(with("Frage?", "Saugglocke", List.of(" "), four, "Duden", "leicht")),
        Arguments.of(with("Frage?", "x".repeat(41), List.of(), four, "Duden", "leicht")),
        Arguments.of(with("Frage?", "Saugglocke", List.of(), four, "Duden", "extrem")),
        Arguments.of(
            with(
                "Frage?",
                "Saugglocke",
                List.of(),
                List.of("Saugglocken", "Ofenhaken", "Seemannsknoten", "Kinderkreisel"),
                "Duden",
                "leicht")),
        Arguments.of(
            with(
                "Frage?",
                "Saugglocke",
                List.of(),
                List.of("Bierkrug", "bier-krug", "Seemannsknoten", "Kinderkreisel"),
                "Duden",
                "leicht")));
  }

  @ParameterizedTest
  @MethodSource("broken")
  void aQuestionThatBreaksARuleIsInvalid(BluffQuestion question) {
    assertThat(BluffQuestionRules.violationsOf(question)).isNotEmpty();
  }

  @Test
  void theMessagesNameWhatIsWrong() {
    assertThat(
            BluffQuestionRules.violationsOf(
                    with(
                        "Frage?",
                        "Saugglocke",
                        List.of(),
                        List.of("Saugglocken", "Bierkrug", "bier-krug", "Kinderkreisel"),
                        "Duden",
                        "leicht"))
                .stream()
                .collect(Collectors.joining(" ")))
        .contains("„Saugglocken“ ist fast gleich der Lösung")
        .contains("„bier-krug“ ist fast gleich einem anderen Köder");
  }
}
