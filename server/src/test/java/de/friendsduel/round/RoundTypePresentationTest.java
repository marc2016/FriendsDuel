package de.friendsduel.round;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

class RoundTypePresentationTest {

  private static final List<String> STEPS = List.of("Erst dies.", "Dann das.", "Am Ende Punkte.");

  private static String text(int length) {
    return "x".repeat(length);
  }

  @Test
  void aDescriptionOf40Or200CharactersIsAccepted() {
    assertThat(new RoundTypePresentation(text(40), STEPS, Lineup.EVERYONE, 5).description())
        .hasSize(40);
    assertThat(new RoundTypePresentation(text(200), STEPS, Lineup.EVERYONE, 5).description())
        .hasSize(200);
  }

  @Test
  void aDescriptionOf39Or201CharactersNamesTheAllowedLength() {
    assertThatThrownBy(() -> new RoundTypePresentation(text(39), STEPS, Lineup.EVERYONE, 5))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessage("Die Kurzbeschreibung hat 39 Zeichen, erlaubt sind 40 bis 200.");
    assertThatThrownBy(() -> new RoundTypePresentation(text(201), STEPS, Lineup.EVERYONE, 5))
        .hasMessage("Die Kurzbeschreibung hat 201 Zeichen, erlaubt sind 40 bis 200.");
  }

  @Test
  void anEmptyDescriptionIsMissing() {
    assertThatThrownBy(() -> new RoundTypePresentation("   ", STEPS, Lineup.EVERYONE, 5))
        .hasMessage("Die Kurzbeschreibung fehlt.");
  }

  @Test
  void spacesAtTheEdgesDoNotCount() {
    var presentation = new RoundTypePresentation("  " + text(40) + "  ", STEPS, Lineup.IN_TURN, 1);

    assertThat(presentation.description()).isEqualTo(text(40));
  }

  @Test
  void theDurationIsOneToSixtyMinutes() {
    assertThat(new RoundTypePresentation(text(40), STEPS, Lineup.EVERYONE, 1).minutes()).isOne();
    assertThat(new RoundTypePresentation(text(40), STEPS, Lineup.EVERYONE, 60).minutes())
        .isEqualTo(60);
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), STEPS, Lineup.EVERYONE, 0))
        .hasMessage("Die Dauer ist 0 Minuten, erlaubt sind 1 bis 60.");
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), STEPS, Lineup.EVERYONE, 61))
        .hasMessage("Die Dauer ist 61 Minuten, erlaubt sind 1 bis 60.");
  }

  @Test
  void aMissingLineupIsNamed() {
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), STEPS, null, 5))
        .hasMessage("Die Besetzung fehlt.");
  }

  @Test
  void twoOrFourStepsNameTheAllowedCount() {
    assertThatThrownBy(
            () -> new RoundTypePresentation(text(40), STEPS.subList(0, 2), Lineup.EVERYONE, 5))
        .hasMessage("Es sind 2 Schritte „So geht's“, erlaubt sind genau 3.");
    var four = List.of("Eins.", "Zwei.", "Drei.", "Vier.");
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), four, Lineup.EVERYONE, 5))
        .hasMessage("Es sind 4 Schritte „So geht's“, erlaubt sind genau 3.");
  }

  @Test
  void anEmptyStepIsNamedByItsNumber() {
    var steps = List.of("Erst dies.", "  ", "Am Ende Punkte.");

    assertThatThrownBy(() -> new RoundTypePresentation(text(40), steps, Lineup.EVERYONE, 5))
        .hasMessage("Schritt 2 „So geht's“ fehlt.");
  }

  @Test
  void aStepOf80CharactersIsAcceptedAndOneOf81NamesTheAllowedLength() {
    var longest = List.of(text(80), "Dann das.", "Am Ende Punkte.");
    var tooLong = List.of("Erst dies.", "Dann das.", text(81));

    assertThat(new RoundTypePresentation(text(40), longest, Lineup.EVERYONE, 5).steps())
        .isEqualTo(longest);
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), tooLong, Lineup.EVERYONE, 5))
        .hasMessage("Schritt 3 „So geht's“ hat 81 Zeichen, erlaubt sind höchstens 80.");
  }

  @Test
  void missingStepsAreNamed() {
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), null, Lineup.EVERYONE, 5))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessage("Die Schritte „So geht's“ fehlen.");
  }
}
