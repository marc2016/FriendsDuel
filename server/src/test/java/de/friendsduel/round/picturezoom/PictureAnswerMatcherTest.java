package de.friendsduel.round.picturezoom;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.picture.PictureEntry;
import de.friendsduel.round.picturezoom.PictureAnswerMatcher.Match;
import java.util.List;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PictureAnswerMatcherTest {

  private static final PictureEntry ROBIN =
      new PictureEntry(
          "pic-ti-0099",
          "tiere",
          "Rotkehlchen",
          List.of("Rotkehlchen"),
          List.of("Vogel", "Singvogel"),
          List.of("Blaukehlchen", "Gimpel"),
          "leicht",
          "Erithacus rubecula.jpg",
          null,
          "CC0",
          null,
          0.5,
          0.5);

  private static final PictureEntry GATE =
      new PictureEntry(
          "pic-se-0001",
          "sehenswuerdigkeiten",
          "Brandenburger Tor",
          List.of("Brandenburger Tor"),
          List.of("Tor"),
          List.of(),
          "leicht",
          "Tor.jpg",
          null,
          "CC0",
          null,
          0.5,
          0.5);

  @ParameterizedTest
  @CsvSource({
    "Rotkehlchen,RIGHT",
    "rotkehlchen!,RIGHT",
    "Rotkelchen,RIGHT",
    "das Rotkehlchen,RIGHT",
    "Vogel,TOO_GENERAL",
    "ein Singvogel,TOO_GENERAL",
    "Blaukehlchen,WRONG",
    "Spatz,WRONG",
    "'',WRONG"
  })
  void robin(String typed, Match expected) {
    assertThat(PictureAnswerMatcher.match(typed, ROBIN)).isEqualTo(expected);
  }

  @ParameterizedTest
  @CsvSource({
    "Brandenburger Tor,RIGHT",
    "brandenburgertor,RIGHT",
    "Brandenbuger Tor,RIGHT",
    "Tor,TOO_GENERAL"
  })
  void gate(String typed, Match expected) {
    assertThat(PictureAnswerMatcher.match(typed, GATE)).isEqualTo(expected);
  }
}
