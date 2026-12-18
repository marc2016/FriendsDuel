package de.friendsduel.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WhoAmITermRulesTest {

  @Test
  void pumucklWithTheFormsPumucklAndMeisterEdersPumucklIsValid() {
    var pumuckl = pumucklWithForms(List.of("Pumuckl", "Meister Eders Pumuckl"));

    assertThat(WhoAmITermRules.violationsOf(pumuckl)).isEmpty();
  }

  @Test
  void aTermWithAnEmptyTermIsInvalid() {
    var empty = term(" ", "Figur", "leicht", List.of("Pumuckl"));

    assertThat(WhoAmITermRules.violationsOf(empty)).contains("Der Begriff fehlt.");
  }

  @Test
  void aTermOfTheCategoryPflanzeIsInvalid() {
    var plant = term("Rose", "Pflanze", "leicht", List.of("Rose"));

    assertThat(WhoAmITermRules.violationsOf(plant))
        .containsExactly(
            "Die Kategorie „Pflanze“ gibt es nicht, erlaubt sind Person, Figur, Tier und Gegenstand.");
  }

  @Test
  void aTermOfTheDifficultyExtremIsInvalid() {
    var extreme = term("Pumuckl", "Figur", "extrem", List.of("Pumuckl"));

    assertThat(WhoAmITermRules.violationsOf(extreme))
        .containsExactly(
            "Die Schwierigkeit „extrem“ gibt es nicht, erlaubt sind leicht, mittel und schwer.");
  }

  @Test
  void aTermWithoutIdIsInvalid() {
    var withoutId =
        new WhoAmITerm("", "figuren", "Pumuckl", "Figur", "leicht", List.of("Pumuckl"), Map.of());

    assertThat(WhoAmITermRules.violationsOf(withoutId)).containsExactly("Die Kennung fehlt.");
  }

  @Test
  void pumucklWithoutTheFormPumucklIsInvalid() {
    var pumuckl = pumucklWithForms(List.of("Meister Eders Pumuckl"));

    assertThat(WhoAmITermRules.violationsOf(pumuckl))
        .containsExactly("Die gültigen Formen enthalten den Begriff „Pumuckl“ nicht.");
  }

  @Test
  void pumucklWithAnEmptyFormIsInvalid() {
    var pumuckl = pumucklWithForms(List.of("Pumuckl", " "));

    assertThat(WhoAmITermRules.violationsOf(pumuckl)).containsExactly("Eine Form ist leer.");
  }

  @Test
  void pumucklWithAFormOf61CharactersIsInvalid() {
    var pumuckl = pumucklWithForms(List.of("Pumuckl", "P".repeat(61)));

    assertThat(WhoAmITermRules.violationsOf(pumuckl))
        .containsExactly("Die Form „%s“ ist länger als 60 Zeichen.".formatted("P".repeat(61)));
  }

  @Test
  void pumucklWithTheFormsPumucklAndDerPumucklIsInvalid() {
    var pumuckl = pumucklWithForms(List.of("Pumuckl", "der pumuckl"));

    assertThat(WhoAmITermRules.violationsOf(pumuckl))
        .containsExactly("Die Form „der pumuckl“ gleicht der Form „Pumuckl“.");
  }

  private static WhoAmITerm pumucklWithForms(List<String> accepted) {
    return term("Pumuckl", "Figur", "leicht", accepted);
  }

  private static WhoAmITerm term(
      String term, String category, String difficulty, List<String> accepted) {
    return new WhoAmITerm(
        "wer-fi-0001", "figuren", term, category, difficulty, accepted, Map.of("echt", false));
  }
}
