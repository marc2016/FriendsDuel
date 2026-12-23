package de.friendsduel.bots;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ThoughtCheckTest {

  @Test
  void aHarmlessReplyIsKeptWithoutSurroundingSpace() {
    assertThat(ThoughtCheck.checked("  Bin ich ein Tier?\n")).contains("Bin ich ein Tier?");
  }

  @Test
  void anEmptyOrTooLongReplyIsDropped() {
    assertThat(ThoughtCheck.checked("   ")).isEmpty();
    assertThat(ThoughtCheck.checked("a".repeat(ThoughtCheck.MAX_LENGTH + 1))).isEmpty();
  }

  @Test
  void aReplyAboutALeftOutTopicIsDroppedWhateverItsSpelling() {
    assertThat(ThoughtCheck.checked("Ist es ein KRIEGSSCHIFF?")).isEmpty();
    assertThat(ThoughtCheck.checked("Völkermord")).isEmpty();
    assertThat(ThoughtCheck.checked("Selbstmord")).isEmpty();
    assertThat(ThoughtCheck.checked("Bin ich ein Diktator?")).isEmpty();
  }

  @Test
  void wordsThatOnlyContainAStemLaterOnStayAllowed() {
    assertThat(ThoughtCheck.checked("Schlagzeug")).contains("Schlagzeug");
    assertThat(ThoughtCheck.checked("Bombenstimmung? Nein: Kerzenschein")).isEmpty();
    assertThat(ThoughtCheck.checked("Edelmann")).contains("Edelmann");
  }
}
