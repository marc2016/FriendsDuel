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
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.QuestionPlay.Verdict;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardBuzzed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSlot;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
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
    @Nullable Result lastResult) {

  record Result(
      Nickname player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position) {}

  private static final Duration INTRO = Duration.ofSeconds(3);
  private static final Duration VERDICT = Duration.ofSeconds(3);
  private static final int MAX_FACEOFFS = 3;

  static SurveyBoard first(
      SurveyBoardSettings settings,
      Map<Team, List<Nickname>> teams,
      List<BoardQuestion> questions,
      Instant at,
      long seed) {
    SurveyBoard round = new SurveyBoard(settings, teams, questions, 0, new Done(), seed, 0, null);
    return questions.isEmpty() ? round : round.startingQuestion(0, at);
  }

  SurveyBoard startingQuestion(int index, Instant at) {
    return new SurveyBoard(
        settings,
        teams,
        questions,
        index,
        new Intro(frontOf(index), at.plus(INTRO)),
        seed,
        draws,
        null);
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
      case Verdict verdict when event instanceof WakeUp wakeUp ->
          RoundStep.withoutEffects(with(verdict.next()));
      default -> RoundStep.withoutEffects(this);
    };
  }

  private QuestionPlay afterIntro(Intro intro, Instant at) {
    if (intro.front().size() == 1) {
      Team onlyTeamWithPlayers = intro.front().keySet().iterator().next();
      return controlFor(onlyTeamWithPlayers, intro.front(), List.of(), at);
    }
    return new Buzzing(
        intro.front(), new Faceoff(1, null), timeLimitFrom(at, settings.buzzSeconds()));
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
      case Hit hit ->
          shownAsHit(
              acted,
              hit.position(),
              nextTeamTurn(
                  turn, appended(turn.revealed(), hit.position()), turn.strikes(), verdictEnds),
              verdictEnds);
      case NoMatch noMatch ->
          shownWithoutHit(
              new Result(acted.player(), acted.input().text(), SurveyBoardOutcome.STRIKE, null),
              nextTeamTurn(turn, turn.revealed(), turn.strikes() + 1, verdictEnds),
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
        List.of(new ForEveryone(new SurveyBoardRevealed(position))));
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
    return new SurveyBoard(settings, teams, questions, questionIndex, play, seed, draws, result);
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
    return new SurveyBoard(
        settings, teams, questions, questionIndex, play, seed, draws + 1, lastResult);
  }

  private SurveyBoard answeringAfterBuzz(Buzzing buzzing, Nickname player, Instant at) {
    return with(
        new FaceoffAnswer(
            buzzing.front(),
            buzzing.faceoff().firstBuzzTeam() == null
                ? new Faceoff(buzzing.faceoff().attempt(), teamOf(player))
                : buzzing.faceoff(),
            null,
            player,
            List.of(),
            timeLimitFrom(at, settings.faceoffAnswerSeconds())));
  }

  boolean allows(Nickname player, RoundAction action) {
    return switch (action) {
      case BUZZ -> play instanceof Buzzing buzzing && buzzing.front().containsValue(player);
      case ANSWER -> actorOf(play).filter(player::equals).isPresent();
      case SUGGEST, ACCEPT_ANSWER -> false;
    };
  }

  Optional<TimeLimit> timeLimit() {
    return switch (play) {
      case Buzzing buzzing -> Optional.of(buzzing.timeLimit());
      case FaceoffAnswer answer -> Optional.of(answer.timeLimit());
      case TeamTurn turn -> Optional.of(turn.timeLimit());
      case Intro intro -> Optional.empty();
      case Verdict verdict -> Optional.empty();
      case Done done -> Optional.empty();
    };
  }

  Optional<Instant> wakeUpAt() {
    return switch (play) {
      case Intro intro -> Optional.of(intro.until());
      case Verdict verdict -> Optional.of(verdict.until());
      case Buzzing buzzing -> Optional.empty();
      case FaceoffAnswer answer -> Optional.empty();
      case TeamTurn turn -> Optional.empty();
      case Done done -> Optional.empty();
    };
  }

  boolean isOver() {
    return play instanceof Done;
  }

  SurveyBoardView view() {
    if (questions.isEmpty()) {
      return new SurveyBoardView(
          SurveyBoardPhase.DONE, 0, 0, null, List.of(), Map.of(), null, 0, 0, null, null, null);
    }
    QuestionPlay shown = play instanceof Verdict verdict ? verdict.next() : play;
    List<Integer> revealed = revealedIn(shown);
    List<SurveyBoardSlot> slots =
        IntStream.rangeClosed(1, currentQuestion().answers().size())
            .mapToObj(position -> slot(position, revealed))
            .toList();
    return new SurveyBoardView(
        phase(),
        questionIndex + 1,
        questions.size(),
        currentQuestion().question(),
        slots,
        frontIn(shown).entrySet().stream()
            .collect(Collectors.toMap(Map.Entry::getKey, entry -> entry.getValue().value())),
        actorOf(shown).map(Nickname::value).orElse(null),
        slots.stream().map(SurveyBoardSlot::points).filter(Objects::nonNull).mapToInt(p -> p).sum(),
        shown instanceof TeamTurn turn ? turn.strikes() : 0,
        controlTeamIn(shown),
        lastResult == null ? null : resultView(lastResult),
        shown instanceof FaceoffAnswer answer && answer.firstTry() != null
            ? answer.firstTry().position()
            : null);
  }

  private SurveyBoardResult resultView(Result result) {
    var answer =
        result.outcome() == SurveyBoardOutcome.HIT
            ? currentQuestion().answers().get(result.position() - 1)
            : null;
    return new SurveyBoardResult(
        result.player().value(),
        result.input(),
        result.outcome(),
        result.position(),
        answer == null ? null : answer.text(),
        answer == null ? null : answer.points());
  }

  private SurveyBoardSlot slot(int position, List<Integer> revealed) {
    if (!revealed.contains(position)) {
      return SurveyBoardSlot.hidden(position);
    }
    var answer = currentQuestion().answers().get(position - 1);
    return new SurveyBoardSlot(position, true, answer.text(), answer.points());
  }

  private BoardQuestion currentQuestion() {
    return questions.get(questionIndex);
  }

  private SurveyBoardPhase phase() {
    return switch (play) {
      case Intro intro -> SurveyBoardPhase.INTRO;
      case Buzzing buzzing -> SurveyBoardPhase.BUZZING;
      case FaceoffAnswer answer -> SurveyBoardPhase.FACEOFF_ANSWER;
      case Verdict verdict -> SurveyBoardPhase.VERDICT;
      case TeamTurn turn -> SurveyBoardPhase.TEAM_TURN;
      case Done done -> SurveyBoardPhase.DONE;
    };
  }

  private static List<Integer> revealedIn(QuestionPlay shown) {
    return switch (shown) {
      case FaceoffAnswer answer -> answer.revealed();
      case TeamTurn turn -> turn.revealed();
      case Intro intro -> List.of();
      case Buzzing buzzing -> List.of();
      case Verdict verdict -> List.of();
      case Done done -> List.of();
    };
  }

  private static @Nullable Team controlTeamIn(QuestionPlay shown) {
    return shown instanceof TeamTurn turn ? turn.controlTeam() : null;
  }

  private static Map<Team, Nickname> frontIn(QuestionPlay shown) {
    return switch (shown) {
      case Intro intro -> intro.front();
      case Buzzing buzzing -> buzzing.front();
      case FaceoffAnswer answer -> answer.front();
      case TeamTurn turn -> turn.front();
      case Verdict verdict -> frontIn(verdict.next());
      case Done done -> Map.of();
    };
  }

  private static Optional<Nickname> actorOf(QuestionPlay shown) {
    return switch (shown) {
      case FaceoffAnswer answer -> Optional.of(answer.actor());
      case TeamTurn turn -> Optional.of(turn.actor());
      case Intro intro -> Optional.empty();
      case Buzzing buzzing -> Optional.empty();
      case Verdict verdict -> Optional.empty();
      case Done done -> Optional.empty();
    };
  }

  private Map<Team, Nickname> frontOf(int question) {
    return teams.entrySet().stream()
        .filter(team -> !team.getValue().isEmpty())
        .collect(
            Collectors.toMap(
                Map.Entry::getKey, team -> team.getValue().get(question % team.getValue().size())));
  }

  private SurveyBoard with(QuestionPlay changed) {
    return new SurveyBoard(
        settings, teams, questions, questionIndex, changed, seed, draws, lastResult);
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
