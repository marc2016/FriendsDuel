package de.friendsduel.siteadmin;

import de.friendsduel.round.GameSwitches;
import de.friendsduel.storage.SiteSettingsStore;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class SiteSettings implements GameSwitches {

  private static final Logger LOG = LoggerFactory.getLogger(SiteSettings.class);
  private static final String TMDB_API_KEY = "tmdb.api-key";
  private static final String TEST_ROUND_ENABLED = "test-round.enabled";
  private static final String MUSIC_QUIZ_ENABLED = "music-quiz.enabled";
  private static final String LANGUAGE_MODEL_URL = "language-model.url";
  private static final String LANGUAGE_MODEL_NAME = "language-model.model";
  private static final String LANGUAGE_MODEL_KEY = "language-model.api-key";
  private static final String THINKING_BOTS_ENABLED = "thinking-bots.enabled";

  private static final String MAINTENANCE = "maintenance.enabled";
  private static final String GAMES_SWITCHED_OFF = "games.switched-off";

  private final SiteSettingsStore store;
  private final ApplicationEventPublisher events;
  private volatile Optional<String> tmdbApiKey;
  private volatile boolean testRoundEnabled;
  private volatile boolean musicQuizEnabled;
  private volatile Optional<LanguageModel> languageModel;
  private volatile boolean thinkingBotsEnabled;
  private volatile boolean maintenance;
  private volatile Set<String> gamesSwitchedOff;

  public SiteSettings(
      SiteSettingsStore store,
      @Value("${friendsduel.tmdb.api-key:}") String tmdbApiKeyStartValue,
      @Value("${friendsduel.test-round.enabled:false}") boolean testRoundStartValue,
      @Value("${friendsduel.music-quiz.enabled:false}") boolean musicQuizStartValue,
      ApplicationEventPublisher events) {
    this.store = store;
    this.events = events;
    this.tmdbApiKey = keyIn(store.valueOf(TMDB_API_KEY).orElse(tmdbApiKeyStartValue));
    this.testRoundEnabled =
        store.valueOf(TEST_ROUND_ENABLED).map(Boolean::parseBoolean).orElse(testRoundStartValue);
    this.musicQuizEnabled =
        store.valueOf(MUSIC_QUIZ_ENABLED).map(Boolean::parseBoolean).orElse(musicQuizStartValue);
    this.languageModel =
        LanguageModel.of(
            store.valueOf(LANGUAGE_MODEL_URL).orElse(""),
            store.valueOf(LANGUAGE_MODEL_NAME).orElse(""),
            store.valueOf(LANGUAGE_MODEL_KEY).orElse(""));
    this.thinkingBotsEnabled =
        store.valueOf(THINKING_BOTS_ENABLED).map(Boolean::parseBoolean).orElse(false);
    this.maintenance = store.valueOf(MAINTENANCE).map(Boolean::parseBoolean).orElse(false);
    this.gamesSwitchedOff =
        Stream.of(store.valueOf(GAMES_SWITCHED_OFF).orElse("").split(","))
            .filter(game -> !game.isEmpty())
            .collect(Collectors.toUnmodifiableSet());
  }

  /** Sets up the language model behind thinking bots; an empty key keeps the one saved before. */
  public synchronized void saveLanguageModel(String url, String model, String key) {
    String keptKey =
        key.isBlank() ? languageModel.map(LanguageModel::apiKey).orElse("") : key.strip();
    LanguageModel changed =
        LanguageModel.of(url, model, keptKey)
            .orElseThrow(() -> new IllegalArgumentException("Adresse und Modell fehlen."));
    store.save(LANGUAGE_MODEL_URL, changed.url());
    store.save(LANGUAGE_MODEL_NAME, changed.model());
    store.save(LANGUAGE_MODEL_KEY, changed.apiKey());
    languageModel = Optional.of(changed);
    LOG.info("Language model for thinking bots saved in the site admin area");
    events.publishEvent(new SiteSettingsChanged());
  }

  public synchronized void removeLanguageModel() {
    for (String key : List.of(LANGUAGE_MODEL_URL, LANGUAGE_MODEL_NAME, LANGUAGE_MODEL_KEY)) {
      store.save(key, "");
    }
    languageModel = Optional.empty();
    LOG.info("Language model for thinking bots removed in the site admin area");
    events.publishEvent(new SiteSettingsChanged());
  }

  public synchronized void switchThinkingBots(boolean enabled) {
    store.save(THINKING_BOTS_ENABLED, Boolean.toString(enabled));
    thinkingBotsEnabled = enabled;
    LOG.info("Thinking bots switched {} in the site admin area", enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  /** The language model behind thinking bots, if one is set up; switched on or not. */
  public Optional<LanguageModel> languageModel() {
    return languageModel;
  }

  public boolean thinkingBotsEnabled() {
    return thinkingBotsEnabled;
  }

  public synchronized void saveTmdbApiKey(String key) {
    changeTmdbApiKey(key, "saved");
  }

  public synchronized void removeTmdbApiKey() {
    changeTmdbApiKey("", "removed");
  }

  private void changeTmdbApiKey(String value, String change) {
    store.save(TMDB_API_KEY, value);
    tmdbApiKey = keyIn(value);
    LOG.info("TMDB API key {} in the site admin area", change);
    events.publishEvent(new SiteSettingsChanged());
  }

  private static Optional<String> keyIn(String value) {
    return Optional.of(value).filter(key -> !key.isBlank());
  }

  public synchronized void switchTestRound(boolean enabled) {
    store.save(TEST_ROUND_ENABLED, Boolean.toString(enabled));
    testRoundEnabled = enabled;
    LOG.info("Test round switched {} in the site admin area", enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  public synchronized void switchMusicQuiz(boolean enabled) {
    store.save(MUSIC_QUIZ_ENABLED, Boolean.toString(enabled));
    musicQuizEnabled = enabled;
    LOG.info("Music quiz switched {} in the site admin area", enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  /** In maintenance nobody can open a new room, while the open ones go on. */
  public synchronized void switchMaintenance(boolean enabled) {
    store.save(MAINTENANCE, Boolean.toString(enabled));
    maintenance = enabled;
    LOG.info("Maintenance switched {} in the site admin area", enabled ? "on" : "off");
  }

  public boolean maintenance() {
    return maintenance;
  }

  public synchronized void switchGame(String roundTypeId, boolean enabled) {
    var changed = new TreeSet<>(gamesSwitchedOff);
    if (enabled) {
      changed.remove(roundTypeId);
    } else {
      changed.add(roundTypeId);
    }
    store.save(GAMES_SWITCHED_OFF, String.join(",", changed));
    gamesSwitchedOff = Set.copyOf(changed);
    LOG.info("Game {} switched {} in the site admin area", roundTypeId, enabled ? "on" : "off");
    events.publishEvent(new SiteSettingsChanged());
  }

  @Override
  public boolean isSwitchedOff(String roundTypeId) {
    return gamesSwitchedOff.contains(roundTypeId);
  }

  public Optional<String> tmdbApiKey() {
    return tmdbApiKey;
  }

  public boolean testRoundEnabled() {
    return testRoundEnabled;
  }

  public boolean musicQuizEnabled() {
    return musicQuizEnabled;
  }
}
