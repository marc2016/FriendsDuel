package de.friendsduel.round.surveyboard;

import static java.util.function.Predicate.not;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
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
import de.friendsduel.round.surveyboard.QuestionPlay.Stealing;
import de.friendsduel.round.surveyboard.QuestionPlay.TeamTurn;
import de.friendsduel.round.surveyboard.QuestionPlay.Verdict;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardBuzzed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardPotWon;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.SplittableRandom;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

record SurveyBoard(
    SurveyBoardSettings settings,
    Map<Team, List<Nickname>> teams,
    Set<Nickname> removed,
    List<BoardQuestion> questions,
    int questionIndex,
    QuestionPlay play,
    long seed,
    int draws,
    Map<Team, Integer> roundPoints,
    @Nullable Result lastResult,
    @Nullable Correction correction) {

  record Result(
      Nickname player,
      @Nullable String input,
      SurveyBoardOutcome outcome,
      @Nullable Integer position) {}

  private static final Duration INTRO = Duration.ofSeconds(3);
  static final Duration VERDICT = Duration.ofSeconds(3);
  private static final Duration REVEAL_STEP = Duration.ofMillis(1200);
  private static final Duration REVEAL_END = Duration.ofSeconds(3);
  private static final int MAX_FACEOFFS = 3;

  static SurveyBoard first(
      SurveyBoardSettings settings,
      Map<Team, List<Nickname>> teams,
      List<BoardQuestion> questions,
      Instant at,
      long seed) {
    SurveyBoard round =
        new SurveyBoard(
            settings, teams, Set.of(), questions, 0, new Done(), seed, 0, Map.of(), null, null);
    return questions.isEmpty() ? round : round.startingQuestion(0, at);
  }

  SurveyBoard startingQuestion(int index, Instant at) {
    return copy(index, new Intro(frontOf(index), at.plus(INTRO)), draws, roundPoints, null)
        .withCorrection(null);
  }

  RoundStep<SurveyBoard> handle(RoundEvent event) {
    if (event instanceof PlayerActed acted
        && acted.action() == RoundAction.ACCEPT_ANSWER
        && correction != null) {
      return correction.accepted(this, Objects.requireNonNull(acted.input().choice()), acted.at());
    }
    if (event instanceof PlayerLeft left) {
      return new PlayerRemoval(this, left.player()).removed(left.at());
    }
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
              withOneMoreDraw()
                  .withCorrection(null)
                  .answeringAfterBuzz(buzzing, drawnFrom(buzzing), timeUp.at()));
      case FaceoffAnswer answer
          when event instanceof PlayerActed acted && acted.action() == RoundAction.ANSWER ->
          faceoffAnswered(answer, acted);
      case FaceoffAnswer answer when event instanceof TimeUp timeUp ->
          faceoffTimeUp(answer, timeUp);
      case TeamTurn turn
          when event instanceof PlayerActed acted && acted.action() == RoundAction.ANSWER ->
          new TeamPlay(this).answered(turn, acted);
      case TeamTurn turn when event instanceof TimeUp timeUp ->
          new TeamPlay(this).timeUp(turn, timeUp);
      case Stealing stealing
          when event instanceof PlayerActed acted && acted.action() == RoundAction.ANSWER ->
          new TeamPlay(this).submitted(stealing, acted);
      case Stealing stealing
          when event instanceof PlayerActed acted && acted.action() == RoundAction.SUGGEST ->
          new TeamPlay(this).suggested(stealing, acted);
      case Stealing stealing when event instanceof TimeUp timeUp ->
          new TeamPlay(this).stealTimeUp(stealing, timeUp.at());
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
    Instant verdictEnds = acted.at().plus(VERDICT);
    String input = typedIn(acted);
    return switch (AnswerMatcher.match(input, currentQuestion().answers(), answer.revealed())) {
      case Hit hit -> faceoffHit(answer, acted.player(), input, hit.position(), acted.at());
      case NoMatch noMatch ->
          shownWithoutHit(
              new Result(acted.player(), input, SurveyBoardOutcome.MISS, null),
              afterFaceoffTry(
                  answer,
                  FaceoffTry.missedBy(teamOf(acted.player())),
                  answer.revealed(),
                  verdictEnds),
              verdictEnds,
              correctionFor(acted.player(), input));
      case AlreadyRevealed alreadyRevealed -> stayingAfterAlreadyRevealed(acted, alreadyRevealed);
    };
  }

  RoundStep<SurveyBoard> faceoffHit(
      FaceoffAnswer answer, Nickname player, String input, int position, Instant at) {
    Instant verdictEnds = at.plus(VERDICT);
    return shownAsHit(
        player,
        input,
        position,
        afterFaceoffTry(
            answer,
            new FaceoffTry(teamOf(player), position),
            appended(answer.revealed(), position),
            verdictEnds),
        verdictEnds);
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

  RoundStep<SurveyBoard> wonBy(Team team, List<Integer> revealed, RoundStep<SurveyBoard> shown) {
    int pot = currentQuestion().potOf(revealed);
    return new RoundStep<>(
        shown.state().withPotAddedFor(team, pot),
        Stream.concat(
                shown.effects().stream(),
                Stream.of(new ForEveryone(new SurveyBoardPotWon(team, pot))))
            .toList());
  }

  Reveal resolution(
      Map<Team, Nickname> front,
      Team controlTeam,
      Team potWinner,
      int strikes,
      List<Integer> revealed,
      Instant from) {
    return revealing(front, controlTeam, potWinner, strikes, revealed, List.of(), from);
  }

  private RoundStep<SurveyBoard> revealStep(Reveal reveal, Instant at) {
    List<Integer> hidden = hiddenIn(reveal.revealed(), reveal.uncovered());
    if (hidden.isEmpty()) {
      return RoundStep.withoutEffects(
          questionIndex + 1 == questions.size()
              ? with(new Done()).withCorrection(null)
              : startingQuestion(questionIndex + 1, at));
    }
    int bottomMostHidden = hidden.getLast();
    return new RoundStep<>(
        with(
            revealing(
                reveal.front(),
                reveal.controlTeam(),
                reveal.potWinner(),
                reveal.strikes(),
                reveal.revealed(),
                appended(reveal.uncovered(), bottomMostHidden),
                at)),
        List.of(new ForEveryone(new SurveyBoardRevealed(bottomMostHidden, false))));
  }

  private Reveal revealing(
      Map<Team, Nickname> front,
      Team controlTeam,
      @Nullable Team potWinner,
      int strikes,
      List<Integer> revealed,
      List<Integer> uncovered,
      Instant from) {
    Duration shownFor = hiddenIn(revealed, uncovered).isEmpty() ? REVEAL_END : REVEAL_STEP;
    return new Reveal(
        front, controlTeam, potWinner, strikes, revealed, uncovered, from.plus(shownFor));
  }

  List<Integer> hiddenAtCorrection() {
    return correction == null ? List.of() : hiddenIn(correction.play().revealed(), List.of());
  }

  private List<Integer> hiddenIn(List<Integer> revealed, List<Integer> uncovered) {
    return IntStream.rangeClosed(1, currentQuestion().answers().size())
        .filter(position -> !revealed.contains(position) && !uncovered.contains(position))
        .boxed()
        .toList();
  }

  private SurveyBoard withPotAddedFor(Team team, int pot) {
    Map<Team, Integer> added = new HashMap<>(roundPoints);
    added.merge(team, pot, Integer::sum);
    return copy(questionIndex, play, draws, Map.copyOf(added), lastResult);
  }

  RoundStep<SurveyBoard> stayingAfterAlreadyRevealed(
      PlayerActed acted, AlreadyRevealed alreadyRevealed) {
    return RoundStep.withoutEffects(
        withResult(
            new Result(
                acted.player(),
                typedIn(acted),
                SurveyBoardOutcome.ALREADY_REVEALED,
                alreadyRevealed.position())));
  }

  RoundStep<SurveyBoard> shownAsHit(
      Nickname player, String input, int position, QuestionPlay next, Instant verdictEnds) {
    return new RoundStep<>(
        showingVerdict(
            next, verdictEnds, new Result(player, input, SurveyBoardOutcome.HIT, position), null),
        List.of(new ForEveryone(new SurveyBoardRevealed(position, true))));
  }

  private RoundStep<SurveyBoard> faceoffTimeUp(FaceoffAnswer answer, TimeUp timeUp) {
    Instant verdictEnds = timeUp.at().plus(VERDICT);
    return shownWithoutHit(
        new Result(answer.actor(), null, SurveyBoardOutcome.TIME_UP, null),
        afterFaceoffTry(
            answer, FaceoffTry.missedBy(teamOf(answer.actor())), answer.revealed(), verdictEnds),
        verdictEnds,
        null);
  }

  RoundStep<SurveyBoard> shownWithoutHit(
      Result result, QuestionPlay next, Instant verdictEnds, @Nullable Correction correction) {
    return RoundStep.withoutEffects(showingVerdict(next, verdictEnds, result, correction));
  }

  SurveyBoard showingVerdict(
      QuestionPlay next, Instant until, Result result, @Nullable Correction correction) {
    return with(new Verdict(next, until)).withResult(result).withCorrection(correction);
  }

  SurveyBoard withResult(Result result) {
    return copy(questionIndex, play, draws, roundPoints, result);
  }

  Nickname nextInTeamAfter(Nickname player) {
    List<Nickname> order = teams.get(teamOf(player));
    int position = order.indexOf(player);
    return IntStream.rangeClosed(1, order.size())
        .mapToObj(step -> order.get((position + step) % order.size()))
        .filter(not(removed::contains))
        .findFirst()
        .orElse(player);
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
      case SUGGEST ->
          play instanceof Stealing stealing && playing(stealing.stealingTeam()).contains(player);
      case ACCEPT_ANSWER -> correction != null;
      case DRAW -> false;
    };
  }

  Optional<TimeLimit> timeLimit() {
    return play.runningTimeLimit();
  }

  Optional<Instant> wakeUpAt() {
    return play.wakeUpAt();
  }

  // The last answer of a question stays uncovered until the next question or the end of the round.
  Optional<Instant> resultEndsAt() {
    return play instanceof Reveal reveal
            && hiddenIn(reveal.revealed(), reveal.uncovered()).isEmpty()
        ? Optional.of(reveal.until())
        : Optional.empty();
  }

  Optional<Map<Team, Integer>> pointsOnceOver() {
    return play instanceof Done ? Optional.of(roundPoints) : Optional.empty();
  }

  SurveyBoardView viewFor(Viewer viewer) {
    return SurveyBoardView.of(this, viewer);
  }

  BoardQuestion currentQuestion() {
    return questions.get(questionIndex);
  }

  private Map<Team, Nickname> frontOf(int question) {
    return Arrays.stream(Team.values())
        .filter(team -> !playing(team).isEmpty())
        .collect(
            Collectors.toMap(
                team -> team, team -> playing(team).get(question % playing(team).size())));
  }

  List<Nickname> playing(Team team) {
    return teams.getOrDefault(team, List.of()).stream().filter(not(removed::contains)).toList();
  }

  SurveyBoard without(Nickname player) {
    return new SurveyBoard(
        settings,
        teams,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        questions,
        questionIndex,
        play,
        seed,
        draws,
        roundPoints,
        lastResult,
        correction == null || correction.player().equals(player) ? null : correction);
  }

  SurveyBoard restoredTo(Correction correction) {
    return copy(questionIndex, correction.play(), draws, correction.roundPoints(), lastResult)
        .withCorrection(null);
  }

  Correction correctionFor(Nickname player, String input) {
    return new Correction(player, input, play, roundPoints);
  }

  SurveyBoard withCorrection(@Nullable Correction changed) {
    return new SurveyBoard(
        settings,
        teams,
        removed,
        questions,
        questionIndex,
        play,
        seed,
        draws,
        roundPoints,
        lastResult,
        changed);
  }

  SurveyBoard with(QuestionPlay changed) {
    return copy(questionIndex, changed, draws, roundPoints, lastResult);
  }

  private SurveyBoard copy(
      int questionIndex,
      QuestionPlay play,
      int draws,
      Map<Team, Integer> roundPoints,
      @Nullable Result lastResult) {
    return new SurveyBoard(
        settings,
        teams,
        removed,
        questions,
        questionIndex,
        play,
        seed,
        draws,
        roundPoints,
        lastResult,
        correction);
  }

  static String typedIn(PlayerActed acted) {
    return Objects.requireNonNull(acted.input().text());
  }

  static TimeLimit timeLimitFrom(Instant from, int seconds) {
    return new TimeLimit(from, from.plusSeconds(seconds));
  }

  static Team other(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  static List<Integer> appended(List<Integer> revealed, int position) {
    return Stream.concat(revealed.stream(), Stream.of(position)).toList();
  }
}
