package de.friendsduel.siteadmin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SiteSettingsTest {

  private final InMemorySiteSettingsStore store = new InMemorySiteSettingsStore();
  private final List<Object> published = new ArrayList<>();

  @Test
  void withoutASavedValueTheTestRoundFollowsTheStartValueOfTheServerConfiguration() {
    assertThat(settingsStartingWith(true).testRoundEnabled()).isTrue();
    assertThat(settingsStartingWith(false).testRoundEnabled()).isFalse();
  }

  @Test
  void aSavedTestRoundSwitchBeatsTheStartValueOfTheServerConfiguration() {
    store.save("test-round.enabled", "false");

    assertThat(settingsStartingWith(true).testRoundEnabled()).isFalse();
  }

  @Test
  void theSwitchedTestRoundAppliesAtOnceIsReportedAsChangeAndStaysSwitchedAfterARestart() {
    SiteSettings settings = settingsStartingWith(false);

    settings.switchTestRound(true);

    assertThat(settings.testRoundEnabled()).isTrue();
    assertThat(published).containsExactly(new SiteSettingsChanged());
    assertThat(settingsStartingWith(false).testRoundEnabled()).isTrue();
  }

  @Test
  void aSwitchThatCannotBeSavedLeavesTheTestRoundAsItWasAndReportsNoChange() {
    var failingStore =
        new InMemorySiteSettingsStore() {
          @Override
          public void save(String name, String value) {
            throw new IllegalStateException("database unreachable");
          }
        };
    var settings = new SiteSettings(failingStore, false, published::add);

    assertThatThrownBy(() -> settings.switchTestRound(true))
        .isInstanceOf(IllegalStateException.class);

    assertThat(settings.testRoundEnabled()).isFalse();
    assertThat(published).isEmpty();
  }

  private SiteSettings settingsStartingWith(boolean testRoundEnabled) {
    return new SiteSettings(store, testRoundEnabled, published::add);
  }
}
