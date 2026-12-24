package de.friendsduel.bots;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class ThoughtCheckTest {

  private static final int LONGEST = 400;

  @Test
  void aHarmlessReplyIsKeptWithoutSurroundingSpace() {
    assertThat(checked("  Bin ich ein Tier?\n")).contains("Bin ich ein Tier?");
  }

  @Test
  void anEmptyOrTooLongReplyIsDropped() {
    assertThat(checked("   ")).isEmpty();
    assertThat(checked("a".repeat(LONGEST + 1))).isEmpty();
  }

  @Test
  void aReplyAboutALeftOutTopicIsDroppedWhateverItsSpelling() {
    assertThat(checked("Ist es ein KRIEGSSCHIFF?")).isEmpty();
    assertThat(checked("Völkermord")).isEmpty();
    assertThat(checked("Selbstmord")).isEmpty();
    assertThat(checked("Bin ich ein Diktator?")).isEmpty();
  }

  @Test
  void wordsThatOnlyContainAStemLaterOnStayAllowed() {
    assertThat(checked("Schlagzeug")).contains("Schlagzeug");
    assertThat(checked("Bombenstimmung? Nein: Kerzenschein")).isEmpty();
    assertThat(checked("Edelmann")).contains("Edelmann");
  }

  private static Optional<String> checked(String reply) {
    return ThoughtCheck.checked(reply, LONGEST);
  }
}
