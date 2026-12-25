package de.friendsduel.geography;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class OutlineEntryTest {

  private static final OutlineEntry IRELAND =
      entry(List.of("Irland", "Republik Irland"), List.of("Island", "Iran"), "Dublin");

  @ParameterizedTest
  @ValueSource(
      strings = {"Irland", "irland", " IRLAND ", "Irlnad ", "Die Republik Irland", "Irrland"})
  void aNameCountsInAnyCaseAndWithASmallTypo(String typed) {
    // "Irlnad" has two letters swapped, which are two changes in a word of six letters.
    assertThat(IRELAND.isNamedBy(typed)).isEqualTo(!typed.strip().equals("Irlnad"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"Island", "Iran", "Finnland", "", "!!"})
  void anotherCountryIsNoTypo(String typed) {
    assertThat(IRELAND.isNamedBy(typed)).isFalse();
  }

  @ParameterizedTest
  @CsvSource({
    "Algerien,Algier,true",
    "Tunesien,Tunis,true",
    "Mexiko,Mexiko-Stadt,true",
    "El Salvador,San Salvador,true",
    "Berlin,Berlin,true",
    "Guinea-Bissau,Bissau,true",
    "Kos,Kos,true",
    "Kroatien,Zagreb,false",
    "Peru,Lima,false",
    "Island,Reykjavík,false"
  })
  void aPlaceThatSoundsLikeTheAnswerGivesItAway(String name, String place, boolean givesItAway) {
    assertThat(entry(List.of(name), List.of(), place).placeGivesItAway()).isEqualTo(givesItAway);
  }

  @Test
  void aLayerIsReadFromItsRunLengths() {
    assertThat(OutlineMap.cellsOf("2 3 1 1").stream()).containsExactly(2, 3, 4, 6);
    assertThat(OutlineMap.cellsOf("").isEmpty()).isTrue();
  }

  private static OutlineEntry entry(List<String> accepted, List<String> confusions, String place) {
    return new OutlineEntry(
        "X", "p", OutlineKind.COUNTRY, accepted.getFirst(), accepted, confusions, place, "Satz.");
  }
}
