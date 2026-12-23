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
    var settings = new SiteSettings(failingStore, "", false, false, published::add);

    assertThatThrownBy(() -> settings.switchTestRound(true))
        .isInstanceOf(IllegalStateException.class);

    assertThat(settings.testRoundEnabled()).isFalse();
    assertThat(published).isEmpty();
  }

  @Test
  void withoutASavedKeyTheTmdbKeyIsTheStartValueAndABlankStartValueCountsAsNone() {
    assertThat(settingsStartingWithTmdbKey("start-key").tmdbApiKey()).contains("start-key");
    assertThat(settingsStartingWithTmdbKey(" ").tmdbApiKey()).isEmpty();
    assertThat(settingsStartingWithTmdbKey("").tmdbApiKey()).isEmpty();
  }

  @Test
  void aSavedTmdbKeyAppliesAtOnceIsReportedAsChangeAndBeatsTheStartValueAfterARestart() {
    SiteSettings settings = settingsStartingWithTmdbKey("start-key");

    settings.saveTmdbApiKey("saved-key");

    assertThat(settings.tmdbApiKey()).contains("saved-key");
    assertThat(published).containsExactly(new SiteSettingsChanged());
    assertThat(settingsStartingWithTmdbKey("start-key").tmdbApiKey()).contains("saved-key");
  }

  @Test
  void aRemovedTmdbKeyIsGoneAtOnceIsReportedAsChangeAndBeatsTheStartValueAfterARestart() {
    SiteSettings settings = settingsStartingWithTmdbKey("start-key");

    settings.removeTmdbApiKey();

    assertThat(settings.tmdbApiKey()).isEmpty();
    assertThat(published).containsExactly(new SiteSettingsChanged());
    assertThat(settingsStartingWithTmdbKey("start-key").tmdbApiKey()).isEmpty();
  }

  @Test
  void
      aLanguageModelIsSavedWithoutTrailingSlashKeepsItsKeyWhenSavedAgainWithoutOneAndSurvivesARestart() {
    SiteSettings settings = settingsStartingWith(false);

    settings.saveLanguageModel(" https://llm.example/v1/ ", "klein", "geheim");
    settings.saveLanguageModel("https://llm.example/v1", "gross", "");

    assertThat(settings.languageModel())
        .contains(new LanguageModel("https://llm.example/v1", "gross", "geheim"));
    assertThat(settingsStartingWith(false).languageModel())
        .contains(new LanguageModel("https://llm.example/v1", "gross", "geheim"));
    assertThat(settings.languageModel().orElseThrow().toString()).doesNotContain("geheim");
    assertThat(published).hasSize(2);
  }

  @Test
  void aLanguageModelWithoutWebAddressOrNameIsRefused() {
    SiteSettings settings = settingsStartingWith(false);

    assertThatThrownBy(() -> settings.saveLanguageModel("ftp://llm.example", "klein", ""))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> settings.saveLanguageModel("https://llm.example", " ", ""))
        .isInstanceOf(IllegalArgumentException.class);
    assertThat(settings.languageModel()).isEmpty();
  }

  @Test
  void thinkingBotsAreOffUntilSwitchedOnAndARemovedModelIsGoneAfterARestart() {
    SiteSettings settings = settingsStartingWith(false);
    assertThat(settings.thinkingBotsEnabled()).isFalse();
    settings.saveLanguageModel("http://localhost:11434/v1", "llama", "");

    settings.switchThinkingBots(true);
    settings.removeLanguageModel();

    assertThat(settingsStartingWith(false).thinkingBotsEnabled()).isTrue();
    assertThat(settingsStartingWith(false).languageModel()).isEmpty();
  }

  private SiteSettings settingsStartingWith(boolean testRoundEnabled) {
    return new SiteSettings(store, "", testRoundEnabled, false, published::add);
  }

  private SiteSettings settingsStartingWithTmdbKey(String tmdbApiKey) {
    return new SiteSettings(store, tmdbApiKey, false, false, published::add);
  }
}
