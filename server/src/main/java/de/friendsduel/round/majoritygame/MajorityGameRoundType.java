package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.MajorityCatalog;
import de.friendsduel.majority.MajorityPack;
import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.majoritygame.MajorityGameChoices.MajorityGamePack;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameAnswered;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameMerged;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameRevealed;
import de.friendsduel.round.majoritygame.MajorityPhase.Answering;
import de.friendsduel.round.majoritygame.MajorityPhase.Over;
import de.friendsduel.round.majoritygame.MajorityPhase.Revealing;
import de.friendsduel.round.majoritygame.MajorityPhase.Suspense;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
class MajorityGameRoundType implements RoundType<MajorityGameSettings, MajorityGame> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Zu einer offenen Frage schreibt jeder geheim eine kurze Antwort. Punkte gibt es nicht fürs Richtige, sondern dafür, so zu antworten wie die meisten.",
          List.of(
              "Eine offene Frage erscheint auf dem Bildschirm.",
              "Jeder tippt geheim eine kurze Antwort.",
              "Wer so antwortet wie die meisten, holt Punkte."),
          Lineup.EVERYONE,
          5);

  private static final Duration REVEAL = Duration.ofSeconds(15);
  static final int MAX_ANSWER_LENGTH = 40;

  private final MajorityCatalog catalog;
  private final ShowPace pace;

  MajorityGameRoundType(MajorityCatalog catalog) {
    this(catalog, ShowPace.NONE);
  }

  @Autowired
  MajorityGameRoundType(MajorityCatalog catalog, ShowPace pace) {
    this.catalog = catalog;
    this.pace = pace;
  }

  @Override
  public String id() {
    return "majorityGame";
  }

  @Override
  public String name() {
    return "Mehrheit gewinnt";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public MajorityGameSettings defaultSettings() {
    return new MajorityGameSettings(5, null, null, 30, 12);
  }

  @Override
  public Class<MajorityGameSettings> settingsType() {
    return MajorityGameSettings.class;
  }

  @Override
  public void checkSettings(MajorityGameSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    MajorityPack pack =
        catalog.allPacks().stream()
            .filter(known -> known.id().equals(settings.pack()))
            .findFirst()
            .orElseThrow(() -> new RejectionException("Dieses Paket gibt es im Katalog nicht."));
    if (!pack.name().equals(settings.packName())) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new MajorityGameChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new MajorityGamePack(pack.id(), pack.name(), pack.selectableQuestions() > 0))
                .toList()));
  }

  @Override
  public Class<MajorityGame> stateType() {
    return MajorityGame.class;
  }

  @Override
  public MajorityGame start(MajorityGameSettings settings, RoundStart start) {
    List<MajorityQuestion> questions =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.questions(), Set.of());
    questions.forEach(question -> catalog.markAsked(question.id()));
    MajorityPhase phase = questions.isEmpty() ? new Over() : answeringFrom(start.at(), settings);
    return new MajorityGame(
        settings,
        start.teams(),
        questions,
        0,
        phase,
        List.of(),
        Set.of(),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Override
  public RoundStep<MajorityGame> handle(MajorityGame state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && state.phase() instanceof Answering ->
          answered(state, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.ACCEPT_ANSWER
              && state.phase() instanceof Revealing revealing ->
          tapped(state, revealing, Objects.requireNonNull(acted.input().choice()));
      case TimeUp timeUp when state.phase() instanceof Answering -> uncovered(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Suspense -> revealed(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Revealing ->
          RoundStep.withoutEffects(
              state.isLastQuestion()
                  ? state.in(new Over())
                  : state.next(answeringFrom(timeUp.at(), state.settings())));
      case PlayerLeft left when state.phase() instanceof Answering ->
          leftWhileAnswering(state, left);
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static Answering answeringFrom(Instant at, MajorityGameSettings settings) {
    return new Answering(new TimeLimit(at, at.plusSeconds(settings.secondsToAnswer())));
  }

  private RoundStep<MajorityGame> answered(MajorityGame state, PlayerActed acted) {
    MajorityGame withAnswer =
        state.with(
            new PlayerAnswer(
                acted.player(), Objects.requireNonNull(acted.input().text()), acted.at()));
    RoundEffect answeredEffect = new ForEveryone(new MajorityGameAnswered(acted.player().value()));
    if (!withAnswer.everyoneAnswered()) {
      return new RoundStep<>(withAnswer, List.of(answeredEffect));
    }
    RoundStep<MajorityGame> reveal = uncovered(withAnswer, acted.at());
    return new RoundStep<>(
        reveal.state(),
        Stream.concat(Stream.of(answeredEffect), reveal.effects().stream()).toList());
  }

  private RoundStep<MajorityGame> leftWhileAnswering(MajorityGame state, PlayerLeft left) {
    MajorityGame withoutPlayer = state.without(left.player()).withoutAnswerOf(left.player());
    return withoutPlayer.everyoneAnswered()
        ? uncovered(withoutPlayer, left.at())
        : RoundStep.withoutEffects(withoutPlayer);
  }

  /** Uncovers the answers one by one before the result, if there are any. */
  private RoundStep<MajorityGame> uncovered(MajorityGame state, Instant at) {
    Duration suspense = pace.suspenseFor(state.answers().size());
    return suspense.isPositive()
        ? RoundStep.withoutEffects(state.in(new Suspense(new TimeLimit(at, at.plus(suspense)))))
        : revealed(state, at);
  }

  private static RoundStep<MajorityGame> revealed(MajorityGame state, Instant at) {
    List<AnswerGroup> groups =
        AnswerGrouping.groupsOf(state.answers(), state.question().likelyAnswers());
    Map<Team, List<Nickname>> participants = state.participants();
    QuestionScore score = MajorityScoring.scored(groups, participants, state.settings().points());
    List<String> majority =
        groups.stream()
            .filter(group -> score.majority().contains(group.number()))
            .map(AnswerGroup::name)
            .toList();
    return new RoundStep<>(
        state
            .scoring(score.points())
            .in(
                new Revealing(
                    new TimeLimit(at, at.plus(REVEAL)), groups, participants, score, null)),
        List.of(new ForEveryone(new MajorityGameRevealed(majority, score.points()))));
  }

  private static RoundStep<MajorityGame> tapped(
      MajorityGame state, Revealing revealing, int group) {
    Integer selected = revealing.selectedGroup();
    if (selected == null) {
      return RoundStep.withoutEffects(state.in(revealing.selecting(group)));
    }
    if (selected == group) {
      return RoundStep.withoutEffects(state.in(revealing.withoutSelection()));
    }
    return merged(state, revealing, selected, group);
  }

  private static RoundStep<MajorityGame> merged(
      MajorityGame state, Revealing revealing, int into, int absorbed) {
    List<AnswerGroup> groups = AnswerGrouping.merged(revealing.groups(), into, absorbed);
    QuestionScore score =
        MajorityScoring.scored(groups, revealing.participants(), state.settings().points());
    return new RoundStep<>(
        state
            .rescoring(revealing.score().points(), score.points())
            .in(revealing.regrouped(groups, score)),
        List.of(
            new ForEveryone(
                new MajorityGameMerged(revealing.nameOf(absorbed), revealing.nameOf(into)))));
  }

  @Override
  public boolean allows(MajorityGame state, Nickname player, RoundAction action) {
    return switch (action) {
      case ANSWER ->
          state.phase() instanceof Answering
              && state.participates(player)
              && state.answerOf(player).isEmpty();
      case ACCEPT_ANSWER -> state.phase() instanceof Revealing;
      case BUZZ, SUGGEST, DRAW -> false;
    };
  }

  @Override
  public void checkInput(
      MajorityGame state, Nickname player, RoundAction action, RoundInput input) {
    switch (action) {
      case ANSWER -> rejectMissingOrTooLongAnswer(input.text());
      case ACCEPT_ANSWER -> rejectUnknownGroup(state, input.choice());
      case BUZZ, SUGGEST, DRAW -> {}
    }
  }

  private static void rejectMissingOrTooLongAnswer(@Nullable String answer) {
    if (answer == null) {
      throw new RejectionException("Bitte gib eine Antwort ein.");
    }
    if (answer.length() > MAX_ANSWER_LENGTH) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
  }

  private static void rejectUnknownGroup(MajorityGame state, @Nullable Integer group) {
    if (!(state.phase() instanceof Revealing revealing
        && group != null
        && revealing.hasGroup(group))) {
      throw new RejectionException("Diese Gruppe gibt es nicht.");
    }
  }

  @Override
  public MajorityGameView viewFor(MajorityGame state, Viewer viewer) {
    return MajorityGameView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(MajorityGame state) {
    return switch (state.phase()) {
      case Answering answering -> Optional.of(answering.timeLimit());
      case Suspense suspense -> Optional.of(suspense.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(MajorityGame state, Nickname bot, BotLevel level) {
    return MajorityGameBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      MajorityGame state, Nickname bot, BotLevel level, BotMind mind) {
    return MajorityGameBot.thinkingMoveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> questionStartsAt(MajorityGame state) {
    return state.phase() instanceof Answering answering
        ? Optional.of(answering.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(MajorityGame state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(MajorityGame state, Nickname player) {
    return CatalogEntry.at(
        state.questions(),
        state.current(),
        question -> new CatalogEntry(question.id(), question.question()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(MajorityGame state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}
