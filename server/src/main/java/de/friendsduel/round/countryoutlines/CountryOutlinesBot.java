package de.friendsduel.round.countryoutlines;

import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineMap;
import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.picture.PictureAnswerText;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotPicture;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.countryoutlines.OutlinePhase.Guessing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * With every hint a bot recognises the outline more likely, and it stays silent until it does. A
 * thinking bot shows the language model the map everybody sees and types what it answers.
 */
final class CountryOutlinesBot {

  static final String GAME =
      """
      Spiel "Ländersache": Alle sehen den Umriss eines Landes, eines Bundeslandes, eines \
      US-Bundesstaats, eines Kantons, einer Region oder einer Insel und raten, wie es heißt.\
      """;

  /** The share of its hit chance a bot has with none, one, two and three hints. */
  private static final List<Double> CLEARER = List.of(0.25, 0.45, 0.7, 0.95);

  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(5);
  private static final String UNCLEAR = "UNKLAR";

  private CountryOutlinesBot() {}

  static Optional<BotMove> moveOf(CountryOutlines state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Guessing guessing) || !mayGuess(state, bot)) {
      return Optional.empty();
    }
    // One draw for the whole outline, so that every hint adds to the chance instead of a new try.
    double luck = BotDice.of(level, bot.value(), state.entry().id(), "luck").fraction();
    if (luck >= level.hitChance() * CLEARER.get(guessing.hints())) {
      return Optional.empty();
    }
    return Optional.of(
        BotMove.answer(state.entry().name(), typedAt(state, guessing, bot, level, TYPICAL_TYPING)));
  }

  static Optional<BotMove> thinkingMoveOf(
      CountryOutlines state, Nickname bot, BotLevel level, BotMind mind, OutlineMaps maps) {
    if (!(state.phase() instanceof Guessing guessing) || !mayGuess(state, bot)) {
      return Optional.empty();
    }
    Optional<String> reply = mind.thought(question(state.entry(), guessing.hints(), level, maps));
    if (reply.isEmpty()) {
      Instant givenUp = guessing.timeLimit().start().plus(ThinkingBots.PATIENCE);
      return moveOf(state, bot, level)
          .map(move ->
              move.at().isBefore(givenUp) ? BotMove.answer(state.entry().name(), givenUp) : move)
          .filter(move -> move.at().isBefore(guessing.timeLimit().end()));
    }
    return reply
        .map(ThinkingBots::clean)
        .filter(name -> !PictureAnswerText.normalized(name).isEmpty())
        .filter(name -> name.length() <= CountryOutlinesRoundType.LONGEST_ANSWER)
        .filter(name -> !name.toUpperCase(Locale.GERMAN).contains(UNCLEAR))
        .filter(name -> !hasGuessed(state, bot, name))
        .map(name ->
            BotMove.answer(name, typedAt(state, guessing, bot, level, ThinkingBots.THINKING)));
  }

  private static boolean mayGuess(CountryOutlines state, Nickname bot) {
    return state.phase() instanceof Guessing guessing
        && state.searching().anyMatch(bot::equals)
        && !state.hasTried(bot, guessing.hints());
  }

  private static boolean hasGuessed(CountryOutlines state, Nickname bot, String name) {
    String wanted = PictureAnswerText.normalized(name);
    return state.guesses().stream()
        .filter(guess -> guess.player().equals(bot))
        .anyMatch(guess -> PictureAnswerText.normalized(guess.text()).equals(wanted));
  }

  private static Instant typedAt(
      CountryOutlines state, Guessing guessing, Nickname bot, BotLevel level, Duration typical) {
    int seconds = state.settings().secondsPerHint();
    Instant shownAt = guessing.timeLimit().start().plusSeconds((long) guessing.hints() * seconds);
    return BotDice.of(level, bot.value(), state.entry().id(), guessing.hints(), shownAt)
        .after(shownAt, typical, shownAt.plusSeconds(seconds).minusMillis(500));
  }

  private static BotQuestion question(
      OutlineEntry entry, int hints, BotLevel level, OutlineMaps maps) {
    var situation = new StringBuilder("Gesucht ist ");
    situation.append(
        switch (entry.kind()) {
          case COUNTRY -> "ein Land.";
          case GERMAN_STATE -> "ein deutsches Bundesland.";
          case US_STATE -> "ein Bundesstaat der USA.";
          case ISLAND -> "eine Insel.";
          case AUSTRIAN_STATE -> "ein Bundesland in Österreich.";
          case SWISS_CANTON -> "ein Kanton der Schweiz.";
          case ITALIAN_REGION -> "eine Region in Italien.";
        });
    situation.append(" Das Bild zeigt seinen Umriss in Gelb");
    situation.append(hints >= 1 ? ", dazu Nachbarn in Grau und Meer in Blau." : ".");
    if (hints >= 2) {
      situation.append(" Der rote Punkt ist die Hauptstadt oder der größte Ort");
      situation.append(entry.placeGivesItAway() ? "." : ": " + entry.place() + ".");
    }
    if (hints >= 3) {
      situation.append(" Der Name beginnt mit ").append(entry.firstLetter()).append('.');
    }
    String task =
        """
        Wie heißt es? Antworte nur mit dem Namen auf Deutsch. Bist du dir nicht ziemlich sicher, \
        antworte nur mit %s.\
        """
            .formatted(UNCLEAR);
    OutlineMap map = maps.mapOf(entry.id()).orElseThrow();
    int layers = Math.min(hints, 2);
    return new BotQuestion(level, GAME, situation.toString(), task)
        .showing(
            new BotPicture(
                "outline-" + entry.id() + "-" + layers,
                "image/png",
                () -> OutlinePicture.pngOf(map, layers)));
  }
}
