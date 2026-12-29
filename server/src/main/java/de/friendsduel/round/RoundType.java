package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface RoundType<S extends Record, R> {

  String id();

  String name();

  /**
   * Short description, lineup and duration that every view shows next to the name; required for
   * every round type, see docs/rundentypen.md. The cover motif lives in the web app under {@code
   * web/src/rounds/<id>/cover/}.
   */
  RoundTypePresentation presentation();

  /** How hard the game is to get into; players filter the games by it. Required like the above. */
  GameLevel level();

  default boolean offered() {
    return true;
  }

  /** Why the round type is not offered right now; only shown while {@link #offered()} is false. */
  default String notOfferedReason() {
    return "Wird gerade nicht angeboten.";
  }

  S defaultSettings();

  Class<S> settingsType();

  default void checkSettings(S settings) {}

  default Optional<Record> settingsChoices() {
    return Optional.empty();
  }

  Class<R> stateType();

  R start(S settings, RoundStart start);

  RoundStep<R> handle(R state, RoundEvent event);

  boolean allows(R state, Nickname player, RoundAction action);

  default void checkInput(R state, Nickname player, RoundAction action, RoundInput input) {}

  Record viewFor(R state, Viewer viewer);

  Optional<TimeLimit> timeLimit(R state);

  default Optional<Instant> wakeUpAt(R state) {
    return Optional.empty();
  }

  /**
   * When every device should show a signal by itself, such as the moment to react. The platform
   * shifts it over pauses like a time limit and gives it to the devices in server time with the
   * view of the round, without showing it anywhere; while the game is paused it gives nothing.
   */
  default Optional<Instant> signalAt(R state) {
    return Optional.empty();
  }

  /**
   * When the current question appeared, in round time; empty while there is none to read. The
   * platform gives everyone a moment to read it there ({@link ShowPace#reading()}), during which
   * the round stands still. Types that have an introduction of their own, or in which the players
   * need nothing to read, leave it out.
   */
  default Optional<Instant> questionStartsAt(R state) {
    return Optional.empty();
  }

  /**
   * When the result of the current question stops being shown, in round time; empty while no result
   * is shown. The platform holds there for {@link ShowPace#standings()}, or until the room admin
   * moves the show on if that is how the room is set.
   */
  default Optional<Instant> resultEndsAt(R state) {
    return Optional.empty();
  }

  Optional<Map<Team, Integer>> pointsOnceOver(R state);

  /**
   * The entries of the content catalog this player is dealing with right now, or was last once the
   * round is over, so that a report of a wrong question names it. They hold the answers: they go
   * into the report only, never to a device in the room. Required for every type with a catalog.
   */
  default List<CatalogEntry> entriesInPlay(R state, Nickname player) {
    return List.of();
  }

  /**
   * Whether bots take part in rounds of this type. Without, the platform leaves them out of the
   * round: they are not in {@link RoundStart#teams()} and sit the round out.
   */
  default boolean botsCanPlay() {
    return false;
  }

  /**
   * Whether thinking bots, whose moves a language model writes ({@link BotMind}), take part in
   * rounds of this type. Every type that rule-based bots can play, thinking bots can play too.
   */
  default boolean thinkingBotsCanPlay() {
    return botsCanPlay();
  }

  /** Whether thinking bots take part in a round with these settings. */
  default boolean thinkingBotsCanPlay(S settings) {
    return thinkingBotsCanPlay();
  }

  /**
   * The round with a player who comes back or joins while it runs, such as one whose phone was
   * locked when it began. Empty means that the player takes part from the next round on.
   */
  default Optional<R> withLatePlayer(R state, Nickname player, Team team) {
    return Optional.empty();
  }

  /**
   * The settings for a single player against bots, where bots cannot play with the default ones.
   */
  default S settingsAgainstBots() {
    return defaultSettings();
  }

  /**
   * Whether a single player gets something out of a round without opponents, so that the library
   * can offer to try the game out although bots sit it out.
   */
  default boolean playableAlone() {
    return false;
  }

  /**
   * What this bot does next, if anything; only asked when {@link #botsCanPlay()}. The move must
   * follow from the state alone (draw chance with {@link BotDice}), because the platform asks again
   * after every change and carries out the move only once its moment has come.
   */
  default Optional<BotMove> botMove(R state, Nickname bot, BotLevel level) {
    return Optional.empty();
  }

  /**
   * What this thinking bot does next, if anything; only asked when {@link #thinkingBotsCanPlay()}.
   * The mind is the language model of the bot's room. Without own rules for thinking bots it moves
   * like a rule-based one.
   */
  default Optional<BotMove> thinkingBotMove(R state, Nickname bot, BotLevel level, BotMind mind) {
    return botMove(state, bot, level);
  }
}
