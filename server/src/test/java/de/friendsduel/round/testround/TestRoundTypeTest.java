package de.friendsduel.round.testround;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.siteadmin.InMemorySiteSettingsStore;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TestRoundTypeTest {

  private static final SiteSettings SWITCHED_ON =
      new SiteSettings(new InMemorySiteSettingsStore(), true, event -> {});

  private final RoundTypes roundTypes =
      new RoundTypes(List.of(new TestRoundType(SWITCHED_ON)), JsonMapper.builder().build());

  private static final Nickname ANNA = new Nickname("Anna");
  private static final RoundStart ANNA_IN_RED_AND_BEN_IN_BLUE =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(new Nickname("Ben"))),
          Instant.EPOCH,
          7);

  @Test
  void roundStartedFromAPlaylistEntryAwardsThePointsSetAtTheEntry() {
    var entry = new PlaylistEntry("testRound", Map.of("points", 30), 1);

    Round<?> round =
        roundTypes
            .start(entry, ANNA_IN_RED_AND_BEN_IN_BLUE)
            .after(new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH))
            .state();

    assertThat(round.pointsOnceOver()).contains(Map.of(Team.RED, 30));
  }

  @Test
  void afterTheFirstBuzzNobodyMayBuzzAnyMore() {
    Round<?> round =
        roundTypes
            .start(
                new PlaylistEntry("testRound", Map.of("points", 10), 1),
                ANNA_IN_RED_AND_BEN_IN_BLUE)
            .after(new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH))
            .state();

    assertThat(round.allows(new Nickname("Ben"), RoundAction.BUZZ)).isFalse();
  }

  @Test
  void allowsAPlayerOfTheRoundNoActionButBuzzing() {
    Round<?> round =
        roundTypes.start(
            new PlaylistEntry("testRound", Map.of("points", 10), 1), ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(RoundAction.values())
        .filteredOn(action -> round.allows(ANNA, action))
        .containsExactly(RoundAction.BUZZ);
  }

  @Test
  void wakingUpOrLosingAPlayerLeavesTheOpenTestRoundAsItWas() {
    var type = new TestRoundType(SWITCHED_ON);
    TestRound open = type.start(new TestRoundSettings(10), ANNA_IN_RED_AND_BEN_IN_BLUE);

    assertThat(type.handle(open, new WakeUp(Instant.EPOCH)).state()).isEqualTo(open);
    assertThat(type.handle(open, new PlayerLeft(ANNA, Instant.EPOCH)).state()).isEqualTo(open);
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

  @Test
  void eachStateOfTheRoundComesBackFromJsonAsItWas() {
    var json = JsonMapper.builder().build();
    var type = new TestRoundType(SWITCHED_ON);
    TestRound open = type.start(new TestRoundSettings(10), ANNA_IN_RED_AND_BEN_IN_BLUE);
    TestRound won =
        type.handle(open, new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH))
            .state();

    for (TestRound state : List.of(open, won, new TestRound.TimedOut())) {
      assertThat(json.readValue(json.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }
}
