package de.friendsduel.round.whoami;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.whoami.WhoAmIPhase.Asking;
import de.friendsduel.round.whoami.WhoAmIPhase.Voting;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * A thinking bot in "Wer bin ich?": on its turn it asks yes or no questions about its own term or
 * guesses it, and it votes on the questions of the others, whose terms it sees like every player.
 * Without a reply of the language model it asks a plain question and votes "weiß nicht".
 */
final class WhoAmIBot {

  static final String GAME =
      """
      Spiel "Wer bin ich?": Jeder Spieler hat einen geheimen Begriff (eine Person, Figur, \
      ein Tier oder ein Ding), den alle anderen kennen, nur er selbst nicht. Wer dran ist, \
      stellt eine Ja-Nein-Frage über seinen Begriff, die anderen stimmen mit Ja, Nein oder \
      Weiß nicht ab, oder er rät den Begriff. Wer mit weniger Fragen rät, bekommt mehr Punkte.\
      """;

  // Asked in this order when the language model does not answer in time.
  private static final List<String> PLAIN_QUESTIONS =
      List.of(
          "Bin ich ein Mensch?",
          "Bin ich ein Tier?",
          "Bin ich eine echte Person?",
          "Bin ich ein Gegenstand?",
          "Bin ich berühmt?",
          "Komme ich aus einem Film oder einer Serie?",
          "Bin ich größer als ein Auto?",
          "Kann man mich essen?",
          "Lebe ich heute noch?",
          "Komme ich aus Deutschland?",
          "Bin ich eine Frau?",
          "Hat man mich zu Hause?",
          "Bin ich aus einem Buch?",
          "Mache ich Musik?",
          "Treibe ich Sport?");

  private WhoAmIBot() {}

  static Optional<BotMove> move(WhoAmI state, Nickname bot, BotLevel level, BotMind mind) {
    if (!state.participates(bot)) {
      return Optional.empty();
    }
    return switch (state.phase()) {
      case Asking asking when asking.player().equals(bot) ->
          Optional.of(turn(state, bot, level, mind, asking));
      case Voting voting
          when !voting.player().equals(bot) && !voting.votes().containsKey(bot.value()) ->
          Optional.of(vote(state, level, mind, voting));
      default -> Optional.empty();
    };
  }

  private static BotMove turn(
      WhoAmI state, Nickname bot, BotLevel level, BotMind mind, Asking asking) {
    WhoAmIPlayer me = state.player(bot);
    int questionsLeft = state.questionsLeft(bot);
    Instant start = asking.timeLimit().start();
    Instant latest = asking.timeLimit().end().minusSeconds(1);
    String task =
        questionsLeft > 0
            ? """
            Du bist dran. Du hast noch %d Fragen. Stelle die nächste Ja-Nein-Frage, die dir \
            am meisten über deinen Begriff verrät, oder rate ihn, wenn du dir sicher bist. \
            Antworte mit genau einer Zeile: FRAGE: <deine Frage> oder TIPP: <dein Begriff>.\
            """
                .formatted(questionsLeft)
            : "Du hast keine Frage mehr und musst jetzt raten. Antworte mit genau einer Zeile:"
                + " TIPP: <dein Begriff>.";
    Optional<String> reply = mind.thought(new BotQuestion(level, GAME, history(me), task));
    if (reply.isPresent()) {
      Optional<String> guess = ThinkingBots.labelled(reply.get(), "TIPP");
      Optional<String> question = ThinkingBots.labelled(reply.get(), "FRAGE");
      Instant at = ThinkingBots.thoughtAt(level, start, latest);
      if (guess.isPresent() || questionsLeft == 0) {
        String text = guess.or(() -> question).orElse(ThinkingBots.clean(reply.get()));
        return guessing(ThinkingBots.shortened(text, 60), at);
      }
      return asking(
          ThinkingBots.shortened(question.orElse(ThinkingBots.clean(reply.get())), 120), at);
    }
    Instant at = ThinkingBots.giveUpAt(start, latest);
    return questionsLeft > 0
        ? asking(PLAIN_QUESTIONS.get(me.questionsUsed() % PLAIN_QUESTIONS.size()), at)
        : guessing("Keine Ahnung", at);
  }

  private static String history(WhoAmIPlayer me) {
    String asked =
        me.history().stream()
            .filter(entry -> entry.text() != null)
            .map(entry ->
                switch (entry.kind()) {
                  case GUESS -> "Getippt: " + entry.text() + " – falsch";
                  default -> "Gefragt: " + entry.text() + " – " + answerName(entry.answer());
                })
            .collect(Collectors.joining("\n"));
    return asked.isEmpty()
        ? "Du hast noch nichts über deinen Begriff erfahren."
        : "Was du bisher über deinen Begriff weißt:\n" + asked;
  }

  private static String answerName(WhoAmIAnswer answer) {
    return switch (answer) {
      case YES -> "Ja";
      case NO -> "Nein";
      case DONT_KNOW, UNCLEAR -> "unklar";
      case null -> "unklar";
    };
  }

  private static BotMove asking(String question, Instant at) {
    return new BotMove(RoundAction.ANSWER, new RoundInput(question, null), at);
  }

  private static BotMove guessing(String guess, Instant at) {
    return new BotMove(RoundAction.ANSWER, new RoundInput(guess, WhoAmIRoundType.GUESS), at);
  }

  private static BotMove vote(WhoAmI state, BotLevel level, BotMind mind, Voting voting) {
    Instant start = voting.timeLimit().start();
    Instant latest = voting.timeLimit().end().minusSeconds(1);
    String text = voting.text();
    if (text == null) {
      // A spoken question: the bot did not hear it.
      return voting(WhoAmIVote.DONT_KNOW, ThinkingBots.thoughtAt(level, start, latest));
    }
    String term = state.player(voting.player()).term();
    String task =
        voting.kind() == WhoAmIKind.GUESS
            ? """
            Ein Mitspieler hat den Begriff "%s" und tippt "%s". Ist das richtig gemeint, \
            auch mit anderen Worten? Antworte nur mit JA oder NEIN.\
            """
                .formatted(term, text)
            : """
            Ein Mitspieler hat den Begriff "%s" und fragt: "%s". Antworte ehrlich nur mit \
            JA, NEIN oder WEISS NICHT.\
            """
                .formatted(term, text);
    Optional<String> reply =
        mind.thought(new BotQuestion(level, GAME, "Du stimmst gerade ab.", task));
    return reply
        .map(answer -> voting(voteIn(answer), ThinkingBots.thoughtAt(level, start, latest)))
        .orElseGet(() -> voting(WhoAmIVote.DONT_KNOW, ThinkingBots.giveUpAt(start, latest)));
  }

  private static WhoAmIVote voteIn(String reply) {
    String answer = reply.strip().toUpperCase(Locale.GERMAN);
    if (answer.startsWith("JA")) {
      return WhoAmIVote.YES;
    }
    if (answer.startsWith("NEIN")) {
      return WhoAmIVote.NO;
    }
    return WhoAmIVote.DONT_KNOW;
  }

  private static BotMove voting(WhoAmIVote vote, Instant at) {
    return new BotMove(RoundAction.SUGGEST, new RoundInput(null, vote.ordinal()), at);
  }
}
