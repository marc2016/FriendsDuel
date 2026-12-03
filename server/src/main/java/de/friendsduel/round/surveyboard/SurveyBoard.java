package de.friendsduel.round.surveyboard;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.surveyboard.AnswerMatcher.AlreadyRevealed;
import de.friendsduel.round.surveyboard.AnswerMatcher.Hit;
import de.friendsduel.round.surveyboard.AnswerMatcher.NoMatch;
import de.friendsduel.round.surveyboard.QuestionPlay.Buzzing;
import de.friendsduel.round.surveyboard.QuestionPlay.Done;
import de.friendsduel.round.surveyboard.QuestionPlay.Faceoff;
import de.friendsduel.round.surveyboard.QuestionPlay.FaceoffAnswer;
import de.friendsduel.round.surveyboard.QuestionPlay.FaceoffTry;
import de.friendsduel.round.surveyboard.QuestionPlay.Intro;
import de.friendsduel.round.surveyboard.QuestionPlay.Reveal;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.QuestionPlay.Verdict;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardBuzzed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardPotWon;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardStruck;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.SplittableRandom;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

record SurveyBoard(
    SurveyBoardSettings settings,
    Map<Team, List<Nickname>> teams,
    List<BoardQuestion> questions,
    int questionIndex,
    QuestionPlay play,
    long seed,
    int draws,
    Map<Team, Integer> roundPoints,
    @Nullable Result lastResult) {

  record Result(
      Nickname player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position) {}

  private static final Duration INTRO = Duration.ofSeconds(3);
  private static final Duration VERDICT = Duration.ofSeconds(3);
  private static final Duration REVEAL_STEP = Duration.ofMillis(1200);
  private static final Duration REVEAL_END = Duration.ofSeconds(3);
  private static final int MAX_FACEOFFS = 3;
  private static final int MAX_STRIKES = 3;

  static SurveyBoard first(
      SurveyBoardSettings settings,
      Map<Team, List<Nickname>> teams,
      List<BoardQuestion> questions,
      Instant at,
      long seed) {
    SurveyBoard round =
        new SurveyBoard(settings, teams, questions, 0, new Done(), seed, 0, Map.of(), null);
    return questions.isEmpty() ? round : round.startingQuestion(0, at);
  }

  SurveyBoard startingQuestion(int index, Instant at) {
    return copy(index, new Intro(frontOf(index), at.plus(INTRO)), draws, roundPoints, null);
  }

  RoundStep<SurveyBoard> handle(RoundEvent event) {
    return switch (play) {
      case Intro intro when event instanceof WakeUp wakeUp ->
          RoundStep.withoutEffects(with(afterIntro(intro, wakeUp.at())));
      case Buzzing buzzing
          when event instanceof PlayerActed acted && acted.action() == RoundAction.BUZZ ->
          new RoundStep<>(
              answeringAfterBuzz(buzzing, acted.player(), acted.at()),
              List.of(new ForEveryone(new SurveyBoardBuzzed(acted.player().value()))));
      case Buzzing buzzing when event instanceof TimeUp timeUp ->
          RoundStep.withoutEffects(
              withOneMoreDraw().answeringAfterBuzz(buzzing, drawnFrom(buzzing), timeUp.at()));
      case FaceoffAnswer answer
          when event instanceof PlayerActed acted && acted.action() == RoundAction.ANSWER ->
          faceoffAnswered(answer, acted);
      case FaceoffAnswer answer when event instanceof TimeUp timeUp ->
          faceoffTimeUp(answer, timeUp);
      case TeamTurn turn
          when event instanceof PlayerActed acted && acted.action() == RoundAction.ANSWER ->
          teamAnswered(turn, acted);
      case TeamTurn turn when event instanceof TimeUp timeUp ->
          struck(
              turn,
              new Result(turn.actor(), null, SurveyBoardOutcome.TIME_UP, null),
              timeUp.at().plus(VERDICT));
      case Reveal reveal when event instanceof WakeUp wakeUp -> revealStep(reveal, wakeUp.at());
      case Verdict verdict when event instanceof WakeUp wakeUp ->
          RoundStep.withoutEffects(with(verdict.next()));
      default -> RoundStep.withoutEffects(this);
    };
  }

  private QuestionPlay afterIntro(Intro intro, Instant at) {
    if (intro.front().isEmpty()) {
      return new Done();
    }
    if (intro.front().size() == 1) {
      Team onlyTeamWithPlayers = intro.front().keySet().iterator().next();
      return controlFor(onlyTeamWithPlayers, intro.front(), List.of(), at);
    }
    return new Buzzing(intro.front(), null, timeLimitFrom(at, settings.buzzSeconds()));
  }

  private RoundStep<SurveyBoard> faceoffAnswered(FaceoffAnswer answer, PlayerActed acted) {
    Team team = teamOf(acted.player());
    Instant verdictEnds = acted.at().plus(VERDICT);
    return switch (AnswerMatcher.match(
        acted.input().text(), currentQuestion().answers(), answer.revealed())) {
      case Hit hit ->
          shownAsHit(
              acted,
              hit.position(),
              afterFaceoffTry(
                  answer,
                  new FaceoffTry(team, hit.position()),
                  appended(answer.revealed(), hit.position()),
                  verdictEnds),
              verdictEnds);
      case NoMatch noMatch ->
          shownWithoutHit(
              new Result(acted.player(), acted.input().text(), SurveyBoardOutcome.MISS, null),
              afterFaceoffTry(answer, FaceoffTry.missedBy(team), answer.revealed(), verdictEnds),
              verdictEnds);
      case AlreadyRevealed alreadyRevealed -> stayingAfterAlreadyRevealed(acted, alreadyRevealed);
    };
  }

  private QuestionPlay afterFaceoffTry(
      FaceoffAnswer answer, FaceoffTry thisTry, List<Integer> revealed, Instant from) {
    FaceoffTry firstTry = answer.firstTry();
    if (firstTry == null) {
      if (thisTry.foundTopAnswer()) {
        return controlFor(thisTry.team(), answer.front(), revealed, from);
      }
      return new FaceoffAnswer(
          answer.front(),
          answer.faceoff(),
          thisTry,
          answer.front().get(other(thisTry.team())),
          revealed,
          timeLimitFrom(from, settings.faceoffAnswerSeconds()));
    }
    if (thisTry.missed() && firstTry.missed()) {
      Faceoff faceoff = answer.faceoff();
      if (faceoff.attempt() == MAX_FACEOFFS) {
        return controlFor(faceoff.firstBuzzTeam(), answer.front(), revealed, from);
      }
      return new Buzzing(
          answer.front(),
          new Faceoff(faceoff.attempt() + 1, faceoff.firstBuzzTeam()),
          timeLimitFrom(from, settings.buzzSeconds()));
    }
    Team winner = thisTry.beats(firstTry) ? thisTry.team() : firstTry.team();
    return controlFor(winner, answer.front(), revealed, from);
  }

  private TeamTurn controlFor(
      Team team, Map<Team, Nickname> front, List<Integer> revealed, Instant from) {
    return new TeamTurn(
        front,
        team,
        nextInTeamAfter(front.get(team)),
        revealed,
        0,
        timeLimitFrom(from, settings.turnSeconds()));
  }

  private RoundStep<SurveyBoard> teamAnswered(TeamTurn turn, PlayerActed acted) {
    Instant verdictEnds = acted.at().plus(VERDICT);
    return switch (AnswerMatcher.match(
        acted.input().text(), currentQuestion().answers(), turn.revealed())) {
      case Hit hit -> {
        List<Integer> revealed = appended(turn.revealed(), hit.position());
        if (revealed.size() == currentQuestion().answers().size()) {
          yield wonBy(
              turn.controlTeam(),
              revealed,
              shownAsHit(
                  acted,
                  hit.position(),
                  resolution(turn, turn.strikes(), revealed, verdictEnds),
                  verdictEnds));
        }
        yield shownAsHit(
            acted,
            hit.position(),
            nextTeamTurn(turn, revealed, turn.strikes(), verdictEnds),
            verdictEnds);
      }
      case NoMatch noMatch ->
          struck(
              turn,
              new Result(acted.player(), acted.input().text(), SurveyBoardOutcome.STRIKE, null),
              verdictEnds);
      case AlreadyRevealed alreadyRevealed -> stayingAfterAlreadyRevealed(acted, alreadyRevealed);
    };
  }

  private TeamTurn nextTeamTurn(
      TeamTurn turn, List<Integer> revealed, int strikes, Instant verdictEnds) {
    return new TeamTurn(
        turn.front(),
        turn.controlTeam(),
        nextInTeamAfter(turn.actor()),
        revealed,
        strikes,
        timeLimitFrom(verdictEnds, settings.turnSeconds()));
  }

  private RoundStep<SurveyBoard> wonBy(
      Team team, List<Integer> revealed, RoundStep<SurveyBoard> shown) {
    int pot = revealed.stream().mapToInt(this::pointsAt).sum();
    return new RoundStep<>(
        shown.state().withPotAddedFor(team, pot),
        Stream.concat(
                shown.effects().stream(),
                Stream.of(new ForEveryone(new SurveyBoardPotWon(team, pot))))
            .toList());
  }

  private Reveal resolution(TeamTurn turn, int strikes, List<Integer> revealed, Instant from) {
    return revealing(turn.front(), turn.controlTeam(), strikes, revealed, List.of(), from);
  }

  private RoundStep<SurveyBoard> revealStep(Reveal reveal, Instant at) {
    List<Integer> hidden = hiddenIn(reveal.revealed(), reveal.uncovered());
    if (hidden.isEmpty()) {
      return RoundStep.withoutEffects(
          questionIndex + 1 == questions.size()
              ? with(new Done())
              : startingQuestion(questionIndex + 1, at));
    }
    int lowestHidden = hidden.getLast();
    return new RoundStep<>(
        with(
            revealing(
                reveal.front(),
                reveal.controlTeam(),
                reveal.strikes(),
                reveal.revealed(),
                appended(reveal.uncovered(), lowestHidden),
                at)),
        List.of(new ForEveryone(new SurveyBoardRevealed(lowestHidden, false))));
  }

  private Reveal revealing(
      Map<Team, Nickname> front,
      Team controlTeam,
      int strikes,
      List<Integer> revealed,
      List<Integer> uncovered,
      Instant from) {
    Duration shownFor = hiddenIn(revealed, uncovered).isEmpty() ? REVEAL_END : REVEAL_STEP;
    return new Reveal(front, controlTeam, strikes, revealed, uncovered, from.plus(shownFor));
  }

  private List<Integer> hiddenIn(List<Integer> revealed, List<Integer> uncovered) {
    return IntStream.rangeClosed(1, currentQuestion().answers().size())
        .filter(position -> !revealed.contains(position) && !uncovered.contains(position))
        .boxed()
        .toList();
  }

  private int pointsAt(int position) {
    return currentQuestion().answers().get(position - 1).points();
  }

  private SurveyBoard withPotAddedFor(Team team, int pot) {
    Map<Team, Integer> added = new HashMap<>(roundPoints);
    added.merge(team, pot, Integer::sum);
    return copy(questionIndex, play, draws, Map.copyOf(added), lastResult);
  }

  private RoundStep<SurveyBoard> struck(TeamTurn turn, Result result, Instant verdictEnds) {
    int strikes = turn.strikes() + 1;
    if (strikes == MAX_STRIKES && !settings.stealEnabled()) {
      return wonBy(
          turn.controlTeam(),
          turn.revealed(),
          shownAsStrike(
              strikes,
              result,
              resolution(turn, strikes, turn.revealed(), verdictEnds),
              verdictEnds));
    }
    return shownAsStrike(
        strikes, result, nextTeamTurn(turn, turn.revealed(), strikes, verdictEnds), verdictEnds);
  }

  private RoundStep<SurveyBoard> shownAsStrike(
      int strikes, Result result, QuestionPlay next, Instant verdictEnds) {
    return new RoundStep<>(
        with(new Verdict(next, verdictEnds)).withResult(result),
        List.of(new ForEveryone(new SurveyBoardStruck(strikes))));
  }

  private RoundStep<SurveyBoard> stayingAfterAlreadyRevealed(
      PlayerActed acted, AlreadyRevealed alreadyRevealed) {
    return RoundStep.withoutEffects(
        withResult(
            new Result(
                acted.player(),
                acted.input().text(),
                SurveyBoardOutcome.ALREADY_REVEALED,
                alreadyRevealed.position())));
  }

  private RoundStep<SurveyBoard> shownAsHit(
      PlayerActed acted, int position, QuestionPlay next, Instant verdictEnds) {
    return new RoundStep<>(
        with(new Verdict(next, verdictEnds))
            .withResult(
                new Result(acted.player(), acted.input().text(), SurveyBoardOutcome.HIT, position)),
        List.of(new ForEveryone(new SurveyBoardRevealed(position, true))));
  }

  private RoundStep<SurveyBoard> faceoffTimeUp(FaceoffAnswer answer, TimeUp timeUp) {
    Instant verdictEnds = timeUp.at().plus(VERDICT);
    return shownWithoutHit(
        new Result(answer.actor(), null, SurveyBoardOutcome.TIME_UP, null),
        afterFaceoffTry(
            answer, FaceoffTry.missedBy(teamOf(answer.actor())), answer.revealed(), verdictEnds),
        verdictEnds);
  }

  private RoundStep<SurveyBoard> shownWithoutHit(
      Result result, QuestionPlay next, Instant verdictEnds) {
    return RoundStep.withoutEffects(with(new Verdict(next, verdictEnds)).withResult(result));
  }

  private SurveyBoard withResult(Result result) {
    return copy(questionIndex, play, draws, roundPoints, result);
  }

  private Nickname nextInTeamAfter(Nickname player) {
    List<Nickname> order = teams.get(teamOf(player));
    return order.get((order.indexOf(player) + 1) % order.size());
  }

  private Team teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  private Nickname drawnFrom(Buzzing buzzing) {
    List<Nickname> candidates =
        Arrays.stream(Team.values()).map(buzzing.front()::get).filter(Objects::nonNull).toList();
    return candidates.get(new SplittableRandom(seed + draws).nextInt(candidates.size()));
  }

  private SurveyBoard withOneMoreDraw() {
    return copy(questionIndex, play, draws + 1, roundPoints, lastResult);
  }

  private SurveyBoard answeringAfterBuzz(Buzzing buzzing, Nickname player, Instant at) {
    return with(
        new FaceoffAnswer(
            buzzing.front(),
            buzzing.faceoff() == null ? new Faceoff(1, teamOf(player)) : buzzing.faceoff(),
            null,
            player,
            List.of(),
            timeLimitFrom(at, settings.faceoffAnswerSeconds())));
  }

  boolean allows(Nickname player, RoundAction action) {
    return switch (action) {
      case BUZZ -> play instanceof Buzzing buzzing && buzzing.front().containsValue(player);
      case ANSWER -> play.actorAtTurn().filter(player::equals).isPresent();
      case SUGGEST, ACCEPT_ANSWER -> false;
    };
  }

  Optional<TimeLimit> timeLimit() {
    return play.runningTimeLimit();
  }

  Optional<Instant> wakeUpAt() {
    return play.wakeUpAt();
  }

  Optional<Map<Team, Integer>> pointsOnceOver() {
    return play instanceof Done ? Optional.of(roundPoints) : Optional.empty();
  }

  SurveyBoardView view() {
    return SurveyBoardView.of(this);
  }

  BoardQuestion currentQuestion() {
    return questions.get(questionIndex);
  }

  private Map<Team, Nickname> frontOf(int question) {
    return teams.entrySet().stream()
        .filter(team -> !team.getValue().isEmpty())
        .collect(
            Collectors.toMap(
                Map.Entry::getKey, team -> team.getValue().get(question % team.getValue().size())));
  }

  private SurveyBoard with(QuestionPlay changed) {
    return copy(questionIndex, changed, draws, roundPoints, lastResult);
  }

  private SurveyBoard copy(
      int questionIndex,
      QuestionPlay play,
      int draws,
      Map<Team, Integer> roundPoints,
      @Nullable Result lastResult) {
    return new SurveyBoard(
        settings, teams, questions, questionIndex, play, seed, draws, roundPoints, lastResult);
  }

  private static TimeLimit timeLimitFrom(Instant from, int seconds) {
    return new TimeLimit(from, from.plusSeconds(seconds));
  }

  private static Team other(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  private static List<Integer> appended(List<Integer> revealed, int position) {
    return Stream.concat(revealed.stream(), Stream.of(position)).toList();
  }
}
