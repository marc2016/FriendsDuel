package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.surveyboard.AnswerMatcher.AlreadyRevealed;
import de.friendsduel.round.surveyboard.AnswerMatcher.Hit;
import de.friendsduel.round.surveyboard.AnswerMatcher.Match;
import de.friendsduel.round.surveyboard.AnswerMatcher.NoMatch;
import de.friendsduel.round.surveyboard.QuestionPlay.Reveal;
import de.friendsduel.round.surveyboard.QuestionPlay.Stealing;
import de.friendsduel.round.surveyboard.QuestionPlay.Suggestion;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.SurveyBoard.Result;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardStruck;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

final class TeamPlay {

  private static final int MAX_STRIKES = 3;

  private final SurveyBoard round;

  TeamPlay(SurveyBoard round) {
    this.round = round;
  }

  RoundStep<SurveyBoard> answered(TeamTurn turn, PlayerActed acted) {
    BoardQuestion question = round.currentQuestion();
    String input = SurveyBoard.typedIn(acted);
    return switch (AnswerMatcher.match(input, question.answers(), turn.revealed())) {
      case Hit hit -> hit(turn, acted.player(), input, hit.position(), acted.at());
      case NoMatch noMatch ->
          struck(
              turn,
              new Result(acted.player(), input, SurveyBoardOutcome.STRIKE, null),
              acted.at().plus(SurveyBoard.VERDICT),
              round.correctionFor(acted.player(), input));
      case AlreadyRevealed alreadyRevealed ->
          round.stayingAfterAlreadyRevealed(acted, alreadyRevealed);
    };
  }

  RoundStep<SurveyBoard> hit(
      TeamTurn turn, Nickname player, String input, int position, Instant at) {
    Instant verdictEnds = at.plus(SurveyBoard.VERDICT);
    List<Integer> revealed = SurveyBoard.appended(turn.revealed(), position);
    if (revealed.size() == round.currentQuestion().answers().size()) {
      return round.wonBy(
          turn.controlTeam(),
          revealed,
          round.shownAsHit(
              player,
              input,
              position,
              round.resolution(
                  turn.front(),
                  turn.controlTeam(),
                  turn.controlTeam(),
                  turn.strikes(),
                  revealed,
                  verdictEnds),
              verdictEnds));
    }
    return round.shownAsHit(
        player,
        input,
        position,
        nextTurn(turn, revealed, turn.strikes(), verdictEnds),
        verdictEnds);
  }

  RoundStep<SurveyBoard> timeUp(TeamTurn turn, TimeUp timeUp) {
    return struck(
        turn,
        new Result(turn.actor(), null, SurveyBoardOutcome.TIME_UP, null),
        timeUp.at().plus(SurveyBoard.VERDICT),
        null);
  }

  RoundStep<SurveyBoard> submitted(Stealing stealing, PlayerActed acted) {
    String input = SurveyBoard.typedIn(acted);
    Match match = matchWhileStealing(stealing, input);
    if (match instanceof AlreadyRevealed alreadyRevealed) {
      return round.stayingAfterAlreadyRevealed(acted, alreadyRevealed);
    }
    return stealJudged(stealing, acted.player(), input, acted.at(), match);
  }

  private RoundStep<SurveyBoard> stealJudged(
      Stealing stealing, Nickname player, String input, Instant at, Match match) {
    Instant verdictEnds = at.plus(SurveyBoard.VERDICT);
    return switch (match) {
      case Hit hit -> stolen(stealing, player, input, hit.position(), at);
      case NoMatch noMatch ->
          keptByControlTeam(
              stealing,
              new Result(player, input, SurveyBoardOutcome.MISS, null),
              verdictEnds,
              round.correctionFor(player, input));
      case AlreadyRevealed alreadyRevealed ->
          keptByControlTeam(
              stealing,
              new Result(
                  player, input, SurveyBoardOutcome.ALREADY_REVEALED, alreadyRevealed.position()),
              verdictEnds,
              null);
    };
  }

  RoundStep<SurveyBoard> stolen(
      Stealing stealing, Nickname player, String input, int position, Instant at) {
    Instant verdictEnds = at.plus(SurveyBoard.VERDICT);
    List<Integer> revealed = SurveyBoard.appended(stealing.revealed(), position);
    return round.wonBy(
        stealing.stealingTeam(),
        revealed,
        round.shownAsHit(
            player,
            input,
            position,
            resolutionAfter(stealing, stealing.stealingTeam(), revealed, verdictEnds),
            verdictEnds));
  }

  private Match matchWhileStealing(Stealing stealing, String input) {
    return AnswerMatcher.match(input, round.currentQuestion().answers(), stealing.revealed());
  }

  RoundStep<SurveyBoard> suggested(Stealing stealing, PlayerActed acted) {
    return RoundStep.withoutEffects(
        round.with(
            stealing.withSuggestion(new Suggestion(acted.player(), SurveyBoard.typedIn(acted)))));
  }

  RoundStep<SurveyBoard> stealTimeUp(Stealing stealing, Instant at) {
    return mostFrequent(stealing.suggestions())
        .map(suggestion ->
            stealJudged(
                stealing,
                suggestion.player(),
                suggestion.text(),
                at,
                matchWhileStealing(stealing, suggestion.text())))
        .orElseGet(() ->
            keptByControlTeam(
                stealing,
                new Result(stealing.submitter(), null, SurveyBoardOutcome.TIME_UP, null),
                at.plus(SurveyBoard.VERDICT),
                null));
  }

  private static Optional<Suggestion> mostFrequent(List<Suggestion> suggestions) {
    Map<String, Long> counts =
        suggestions.stream()
            .collect(Collectors.groupingBy(TeamPlay::sameAnswer, Collectors.counting()));
    Comparator<Integer> byFrequency =
        Comparator.comparingLong(index -> counts.get(sameAnswer(suggestions.get(index))));
    return IntStream.range(0, suggestions.size())
        .boxed()
        .max(byFrequency.thenComparing(Comparator.naturalOrder()))
        .map(suggestions::get);
  }

  private static String sameAnswer(Suggestion suggestion) {
    return AnswerText.of(suggestion.text()).together();
  }

  private RoundStep<SurveyBoard> keptByControlTeam(
      Stealing stealing, Result result, Instant verdictEnds, @Nullable Correction correction) {
    return round.wonBy(
        stealing.controlTeam(),
        stealing.revealed(),
        round.shownWithoutHit(
            result,
            resolutionAfter(stealing, stealing.controlTeam(), stealing.revealed(), verdictEnds),
            verdictEnds,
            correction));
  }

  private Reveal resolutionAfter(
      Stealing stealing, Team potWinner, List<Integer> revealed, Instant from) {
    return round.resolution(
        stealing.front(), stealing.controlTeam(), potWinner, stealing.strikes(), revealed, from);
  }

  private TeamTurn nextTurn(
      TeamTurn turn, List<Integer> revealed, int strikes, Instant verdictEnds) {
    return new TeamTurn(
        turn.front(),
        turn.controlTeam(),
        round.nextInTeamAfter(turn.actor()),
        revealed,
        strikes,
        SurveyBoard.timeLimitFrom(verdictEnds, round.settings().turnSeconds()));
  }

  private RoundStep<SurveyBoard> struck(
      TeamTurn turn, Result result, Instant verdictEnds, @Nullable Correction correction) {
    int strikes = turn.strikes() + 1;
    if (strikes < MAX_STRIKES) {
      return shownAsStrike(
          turn,
          strikes,
          result,
          nextTurn(turn, turn.revealed(), strikes, verdictEnds),
          verdictEnds,
          correction);
    }
    Team stealingTeam = SurveyBoard.other(turn.controlTeam());
    Nickname stealingFront = turn.front().get(stealingTeam);
    if (round.settings().stealEnabled() && stealingFront != null) {
      return shownAsStrike(
          turn,
          strikes,
          result,
          stealingBy(stealingTeam, stealingFront, turn, strikes, verdictEnds),
          verdictEnds,
          correction);
    }
    return round.wonBy(
        turn.controlTeam(),
        turn.revealed(),
        shownAsStrike(
            turn,
            strikes,
            result,
            round.resolution(
                turn.front(),
                turn.controlTeam(),
                turn.controlTeam(),
                strikes,
                turn.revealed(),
                verdictEnds),
            verdictEnds,
            correction));
  }

  private Stealing stealingBy(
      Team stealingTeam, Nickname submitter, TeamTurn turn, int strikes, Instant verdictEnds) {
    return new Stealing(
        turn.front(),
        turn.controlTeam(),
        stealingTeam,
        submitter,
        turn.revealed(),
        strikes,
        List.of(),
        SurveyBoard.timeLimitFrom(verdictEnds, round.settings().stealSeconds()));
  }

  // The struck team is the one in control: a failed steal is never a strike, the pot goes back to
  // the control team instead.
  private RoundStep<SurveyBoard> shownAsStrike(
      TeamTurn turn,
      int strikes,
      Result result,
      QuestionPlay next,
      Instant verdictEnds,
      @Nullable Correction correction) {
    return new RoundStep<>(
        round.showingVerdict(next, verdictEnds, result, correction),
        List.of(new ForEveryone(new SurveyBoardStruck(turn.controlTeam(), strikes))));
  }
}
