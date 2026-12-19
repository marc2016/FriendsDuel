package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.surveyboard.AnswerMatcher.NoMatch;
import de.friendsduel.round.surveyboard.QuestionPlay.Buzzing;
import de.friendsduel.round.surveyboard.QuestionPlay.FaceoffAnswer;
import de.friendsduel.round.surveyboard.QuestionPlay.Stealing;
import de.friendsduel.round.surveyboard.QuestionPlay.Suggestion;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

/**
 * A bot buzzes when it stands in front, and when it has to answer it names a hidden answer of the
 * board or, by chance, a wrong one from the other questions of the round. In a steal it suggests an
 * answer to its team, and if it submits, it takes up the latest suggestion of a teammate.
 */
final class SurveyBoardBot {

  private static final Duration TYPICAL_BUZZ = Duration.ofMillis(2500);
  private static final Duration TYPICAL_TYPING = Duration.ofSeconds(4);
  private static final List<String> WRONG_ANSWERS =
      List.of("Keine Ahnung", "Banane", "Socken", "Fernsehen", "Pizza", "Regenschirm", "Kaffee");

  private SurveyBoardBot() {}

  static Optional<BotMove> moveOf(SurveyBoard state, Nickname bot, BotLevel level) {
    return switch (state.play()) {
      case Buzzing buzzing when buzzing.front().containsValue(bot) ->
          Optional.of(
              BotMove.buzz(
                  dice(state, bot, level, buzzing.timeLimit(), 0)
                      .after(
                          buzzing.timeLimit().start(), TYPICAL_BUZZ, latest(buzzing.timeLimit()))));
      case FaceoffAnswer answer when answer.actor().equals(bot) ->
          Optional.of(answering(state, bot, level, answer.timeLimit(), answer.revealed()));
      case TeamTurn turn when turn.actor().equals(bot) ->
          Optional.of(answering(state, bot, level, turn.timeLimit(), turn.revealed()));
      case Stealing stealing when stealing.submitter().equals(bot) ->
          Optional.of(submitting(state, bot, level, stealing));
      case Stealing stealing
          when state.playing(stealing.stealingTeam()).contains(bot)
              && stealing.suggestions().stream().noneMatch(each -> each.player().equals(bot)) ->
          Optional.of(
              BotMove.suggest(
                  answerText(state, bot, level, stealing.timeLimit(), stealing.revealed()),
                  dice(state, bot, level, stealing.timeLimit(), stealing.revealed().size())
                      .after(
                          stealing.timeLimit().start(),
                          TYPICAL_TYPING,
                          latest(stealing.timeLimit()))));
      default -> Optional.empty();
    };
  }

  private static BotMove answering(
      SurveyBoard state,
      Nickname bot,
      BotLevel level,
      TimeLimit timeLimit,
      List<Integer> revealed) {
    return BotMove.answer(
        answerText(state, bot, level, timeLimit, revealed),
        dice(state, bot, level, timeLimit, revealed.size())
            .after(timeLimit.start(), TYPICAL_TYPING, latest(timeLimit)));
  }

  // The submitter leaves its teammates time to suggest, then takes the latest suggestion.
  private static BotMove submitting(
      SurveyBoard state, Nickname bot, BotLevel level, Stealing stealing) {
    TimeLimit timeLimit = stealing.timeLimit();
    Optional<Suggestion> fromTeammate =
        stealing.suggestions().stream()
            .filter(suggestion -> !suggestion.player().equals(bot))
            .reduce((first, second) -> second);
    Duration leftToTeammates = Duration.between(timeLimit.start(), timeLimit.end()).dividedBy(2);
    Instant at =
        dice(state, bot, level, timeLimit, stealing.suggestions().size())
            .after(timeLimit.start().plus(leftToTeammates), TYPICAL_TYPING, latest(timeLimit));
    return BotMove.answer(
        fromTeammate
            .map(Suggestion::text)
            .orElseGet(() -> answerText(state, bot, level, timeLimit, stealing.revealed())),
        at);
  }

  private static String answerText(
      SurveyBoard state,
      Nickname bot,
      BotLevel level,
      TimeLimit timeLimit,
      List<Integer> revealed) {
    BotDice dice = dice(state, bot, level, timeLimit, revealed.size() + 100);
    List<CatalogAnswer> board = state.currentQuestion().answers();
    List<Integer> hidden =
        IntStream.rangeClosed(1, board.size())
            .filter(place -> !revealed.contains(place))
            .boxed()
            .toList();
    if (!hidden.isEmpty() && dice.hits()) {
      return board.get(hiddenPick(hidden, level, dice) - 1).text();
    }
    return wrongAnswer(state, board, revealed, dice);
  }

  // A hard bot knows the top answers best, an easy one any answer as well as another.
  private static int hiddenPick(List<Integer> hidden, BotLevel level, BotDice dice) {
    double leaning =
        switch (level) {
          case EASY -> 1.0;
          case MEDIUM, JOKER, BLUFFER -> 0.6;
          case HARD, QUIZ_ACE -> 0.3;
        };
    int index = (int) Math.floor(Math.pow(dice.fraction(), 1 / leaning) * hidden.size());
    return hidden.get(Math.min(index, hidden.size() - 1));
  }

  private static String wrongAnswer(
      SurveyBoard state, List<CatalogAnswer> board, List<Integer> revealed, BotDice dice) {
    List<String> fromOtherQuestions =
        state.questions().stream()
            .filter(question -> question != state.currentQuestion())
            .flatMap(question -> question.answers().stream().map(CatalogAnswer::text))
            .toList();
    List<String> candidates = fromOtherQuestions.isEmpty() ? WRONG_ANSWERS : fromOtherQuestions;
    for (int tries = 0; tries < 5; tries++) {
      String candidate = dice.oneOf(candidates);
      if (AnswerMatcher.match(candidate, board, revealed) instanceof NoMatch) {
        return candidate;
      }
    }
    return WRONG_ANSWERS.getFirst();
  }

  private static BotDice dice(
      SurveyBoard state, Nickname bot, BotLevel level, TimeLimit timeLimit, int step) {
    return BotDice.of(level, bot.value(), state.questionIndex(), timeLimit.start(), step);
  }

  private static Instant latest(TimeLimit timeLimit) {
    return timeLimit.end().minusSeconds(1);
  }
}
