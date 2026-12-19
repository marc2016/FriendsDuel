package de.friendsduel.round;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class RoundTypePresentationTest {

  private static String text(int length) {
    return "x".repeat(length);
  }

  @Test
  void aDescriptionOf40Or200CharactersIsAccepted() {
    assertThat(new RoundTypePresentation(text(40), Lineup.EVERYONE, 5).description()).hasSize(40);
    assertThat(new RoundTypePresentation(text(200), Lineup.EVERYONE, 5).description()).hasSize(200);
  }

  @Test
  void aDescriptionOf39Or201CharactersNamesTheAllowedLength() {
    assertThatThrownBy(() -> new RoundTypePresentation(text(39), Lineup.EVERYONE, 5))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessage("Die Kurzbeschreibung hat 39 Zeichen, erlaubt sind 40 bis 200.");
    assertThatThrownBy(() -> new RoundTypePresentation(text(201), Lineup.EVERYONE, 5))
        .hasMessage("Die Kurzbeschreibung hat 201 Zeichen, erlaubt sind 40 bis 200.");
  }

  @Test
  void anEmptyDescriptionIsMissing() {
    assertThatThrownBy(() -> new RoundTypePresentation("   ", Lineup.EVERYONE, 5))
        .hasMessage("Die Kurzbeschreibung fehlt.");
  }

  @Test
  void spacesAtTheEdgesDoNotCount() {
    var presentation = new RoundTypePresentation("  " + text(40) + "  ", Lineup.IN_TURN, 1);

    assertThat(presentation.description()).isEqualTo(text(40));
  }

  @Test
  void theDurationIsOneToSixtyMinutes() {
    assertThat(new RoundTypePresentation(text(40), Lineup.EVERYONE, 1).minutes()).isOne();
    assertThat(new RoundTypePresentation(text(40), Lineup.EVERYONE, 60).minutes()).isEqualTo(60);
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), Lineup.EVERYONE, 0))
        .hasMessage("Die Dauer ist 0 Minuten, erlaubt sind 1 bis 60.");
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), Lineup.EVERYONE, 61))
        .hasMessage("Die Dauer ist 61 Minuten, erlaubt sind 1 bis 60.");
  }

  @Test
  void aMissingLineupIsNamed() {
    assertThatThrownBy(() -> new RoundTypePresentation(text(40), null, 5))
        .hasMessage("Die Besetzung fehlt.");
  }
}
