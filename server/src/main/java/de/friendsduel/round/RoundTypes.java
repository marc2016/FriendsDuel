package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.RejectionException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.json.JsonMapper;

@Component
public class RoundTypes implements RoundStarter, SettingsValidator {

  private static final TypeReference<Map<String, Object>> SETTINGS = new TypeReference<>() {};

  private final List<RoundType<?, ?>> available;
  private final JsonMapper json;
  private final BotMinds minds;
  private final GameSwitches switches;

  public RoundTypes(List<RoundType<?, ?>> available, JsonMapper json) {
    this(available, json, BotMinds.NONE);
  }

  public RoundTypes(List<RoundType<?, ?>> available, JsonMapper json, BotMinds minds) {
    this(available, json, minds, GameSwitches.ALL_ON);
  }

  @Autowired
  public RoundTypes(
      List<RoundType<?, ?>> available, JsonMapper json, BotMinds minds, GameSwitches switches) {
    this.available = List.copyOf(available);
    this.json = json;
    this.minds = minds;
    this.switches = switches;
  }

  /** Whether the site admin has set up a language model and switched thinking bots on. */
  public boolean thinkingBotsAvailable() {
    return minds.ofSite().available();
  }

  /** Whether thinking bots can be added to the room: it has a language model or the site has. */
  public boolean thinkingBotsAvailableIn(String roomCode) {
    return minds.ofRoom(roomCode).available();
  }

  public List<RoundType<?, ?>> available() {
    return available;
  }

  /** An entry for every round type on offer, as the players can vote for them. */
  public List<PlaylistEntry> offeredWithDefaultSettings() {
    return available.stream()
        .filter(this::isOffered)
        .map(roundType -> new PlaylistEntry(roundType.id(), defaultSettingsOf(roundType), 1))
        .toList();
  }

  /** Whether the game can be played now and the site admin has not switched it off. */
  public boolean isOffered(RoundType<?, ?> roundType) {
    return !switches.isSwitchedOff(roundType.id()) && roundType.offered();
  }

  /** Why the game is not offered; only shown while {@link #isOffered} is false. */
  public String notOfferedReasonOf(RoundType<?, ?> roundType) {
    return switches.isSwitchedOff(roundType.id())
        ? "Für diesen Server ausgeschaltet."
        : roundType.notOfferedReason();
  }

  public void requireOffered(String roundTypeId) {
    if (!isOffered(roundType(roundTypeId))) {
      throw new RejectionException("Dieser Rundentyp wird gerade nicht angeboten.");
    }
  }

  /** The bots that fit a game: thinking ones only where no others can play. */
  public BotLevel botLevelFor(RoundType<?, ?> roundType) {
    return needsAndHasThinkingBots(roundType) ? BotLevel.QUIZ_ACE : BotLevel.MEDIUM;
  }

  public SoloPlay soloPlayOf(RoundType<?, ?> roundType) {
    if (roundType.botsCanPlay() || needsAndHasThinkingBots(roundType)) {
      return SoloPlay.AGAINST_BOTS;
    }
    return roundType.playableAlone() ? SoloPlay.ALONE : SoloPlay.IMPOSSIBLE;
  }

  private boolean needsAndHasThinkingBots(RoundType<?, ?> roundType) {
    return !roundType.botsCanPlay() && roundType.thinkingBotsCanPlay() && thinkingBotsAvailable();
  }

  public Map<String, Object> defaultSettingsOf(RoundType<?, ?> roundType) {
    return json.convertValue(roundType.defaultSettings(), SETTINGS);
  }

  public Map<String, Object> settingsAgainstBotsOf(RoundType<?, ?> roundType) {
    return json.convertValue(roundType.settingsAgainstBots(), SETTINGS);
  }

  public @Nullable Map<String, Object> settingsChoicesOf(RoundType<?, ?> roundType) {
    return roundType
        .settingsChoices()
        .map(choices -> json.convertValue(choices, SETTINGS))
        .orElse(null);
  }

  @Override
  public Map<String, Object> validSettings(String roundTypeId, Map<String, Object> settings) {
    return json.convertValue(checkedSettingsFor(roundType(roundTypeId), settings), SETTINGS);
  }

  private <S extends Record> S checkedSettingsFor(
      RoundType<S, ?> roundType, Map<String, Object> settings) {
    S valid = settingsFor(roundType, settings);
    roundType.checkSettings(valid);
    return valid;
  }

  @Override
  public Round<?> start(PlaylistEntry entry, RoundStart start) {
    return startWith(roundType(entry.roundType()), entry.settings(), start);
  }

  private <S extends Record, R> Round<R> startWith(
      RoundType<S, R> roundType, Map<String, Object> settings, RoundStart start) {
    return new Round<>(roundType, roundType.start(settingsFor(roundType, settings), start));
  }

  private <S extends Record> S settingsFor(
      RoundType<S, ?> roundType, Map<String, Object> settings) {
    if (settings == null) {
      throw settingsNotFitting(roundType);
    }
    try {
      return json.convertValue(settings, roundType.settingsType());
    } catch (DatabindException invalid) {
      throw rejectionInside(invalid).orElseGet(() -> settingsNotFitting(roundType));
    }
  }

  private static Optional<RejectionException> rejectionInside(DatabindException wrapper) {
    return wrapper.getCause() instanceof RejectionException rejection
        ? Optional.of(rejection)
        : Optional.empty();
  }

  private static RejectionException settingsNotFitting(RoundType<?, ?> roundType) {
    return new RejectionException(
        "Diese Einstellungen passen nicht zum Rundentyp „%s“.".formatted(roundType.name()));
  }

  @Override
  public boolean botsCanPlay(String roundTypeId) {
    return available.stream()
        .anyMatch(roundType -> roundType.id().equals(roundTypeId) && roundType.botsCanPlay());
  }

  @Override
  public boolean thinkingBotsCanPlay(String roundTypeId) {
    return available.stream()
        .anyMatch(
            roundType -> roundType.id().equals(roundTypeId) && roundType.thinkingBotsCanPlay());
  }

  @Override
  public boolean thinkingBotsCanPlay(PlaylistEntry entry) {
    return thinkingBotsCanPlayWith(roundType(entry.roundType()), entry.settings());
  }

  private <S extends Record> boolean thinkingBotsCanPlayWith(
      RoundType<S, ?> roundType, Map<String, Object> settings) {
    return roundType.thinkingBotsCanPlay(settingsFor(roundType, settings));
  }

  public RoundType<?, ?> roundType(String roundTypeId) {
    return available.stream()
        .filter(roundType -> roundType.id().equals(roundTypeId))
        .findFirst()
        .orElseThrow(() -> new RejectionException("Diesen Rundentyp gibt es nicht."));
  }
}
