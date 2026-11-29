package de.friendsduel.round.testround;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.RejectionException;
import de.friendsduel.round.RoundTypes;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TestRoundTypeTest {

  private final RoundTypes roundTypes =
      new RoundTypes(List.of(new TestRoundType()), JsonMapper.builder().build());

  @Test
  void roundStartedFromAPlaylistEntryAwardsThePointsSetAtTheEntry() {
    var entry = new PlaylistEntry("testRound", Map.of("points", 30), 1);

    assertThat(roundTypes.start(entry)).isEqualTo(new TestRound(30));
  }

  @Test
  void rejectsSettingsWithoutAnyPoints() {
    assertThatThrownBy(() -> roundTypes.validSettings("testRound", Map.of("points", 0)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Testrunde braucht mindestens 1 Punkt.");
  }

  @Test
  void rejectsSettingsThatDoNotFitTheTestRound() {
    assertThatThrownBy(() -> roundTypes.validSettings("testRound", Map.of("points", "viele")))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Einstellungen passen nicht zum Rundentyp „Testrunde“.");
  }

  @Test
  void rejectsMissingSettings() {
    assertThatThrownBy(() -> roundTypes.validSettings("testRound", null))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Einstellungen passen nicht zum Rundentyp „Testrunde“.");
  }
}
