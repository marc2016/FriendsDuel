package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.QuestionCatalog;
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
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardChoices.SurveyBoardCategory;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class SurveyBoardRoundType implements RoundType<SurveyBoardSettings, SurveyBoard> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Gesucht sind die häufigsten Antworten einer Umfrage. Wer das Duell am Buzzer gewinnt, deckt mit seinem Team das Brett auf, nach drei Fehlern darf das andere Team klauen.",
          List.of(
              "Je ein Spieler beider Teams buzzert und nennt eine Antwort.",
              "Das Team mit der besseren Antwort deckt reihum weitere Antworten auf.",
              "Nach drei Fehlern darf das andere Team den Topf klauen."),
          Lineup.TEAM_VS_TEAM,
          10);

  private static final Duration CATEGORIES_STAY_FRESH = Duration.ofMinutes(1);
  static final int MAX_ANSWER_LENGTH = 80;
  private static final int MAX_SUGGESTION_LENGTH = 140;

  private record ReadCategories(List<CatalogCategory> categories, Instant readAt) {}

  private final QuestionCatalog catalog;
  private final Clock clock;
  private volatile @Nullable ReadCategories lastRead;

  SurveyBoardRoundType(QuestionCatalog catalog, Clock clock) {
    this.catalog = catalog;
    this.clock = clock;
  }

  @Override
  public String id() {
    return "surveyBoard";
  }

  @Override
  public String name() {
    return "Umfragebrett";
  }

  @Override
  public GameLevel level() {
    return GameLevel.INTERMEDIATE;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public SurveyBoardSettings defaultSettings() {
    return new SurveyBoardSettings(3, null, null, null, 15, 25, 40, 60, true);
  }

  @Override
  public Class<SurveyBoardSettings> settingsType() {
    return SurveyBoardSettings.class;
  }

  @Override
  public void checkSettings(SurveyBoardSettings settings) {
    if (settings.category() == null) {
      return;
    }
    CatalogCategory category =
        categories().stream()
            .filter(known -> known.id().equals(settings.category()))
            .findFirst()
            .orElseThrow(
                () -> new RejectionException("Diese Kategorie gibt es im Fragenkatalog nicht."));
    if (!category.name().equals(settings.categoryName())) {
      throw new RejectionException("Diese Kategorie gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new SurveyBoardChoices(
            categories().stream()
                .map(category -> new SurveyBoardCategory(category.id(), category.name()))
                .toList()));
  }

  @Override
  public Class<SurveyBoard> stateType() {
    return SurveyBoard.class;
  }

  @Override
  public SurveyBoard start(SurveyBoardSettings settings, RoundStart start) {
    List<BoardQuestion> questions =
        catalog
            .pick(Optional.ofNullable(settings.category()), settings.questions(), Set.of())
            .stream()
            .map(question -> BoardQuestion.of(question, settings.boardSize()))
            .toList();
    questions.forEach(question -> catalog.markAsked(question.id()));
    return SurveyBoard.first(settings, start.teams(), questions, start.at(), start.seed());
  }

  @Override
  public RoundStep<SurveyBoard> handle(SurveyBoard state, RoundEvent event) {
    return state.handle(event);
  }

  @Override
  public boolean allows(SurveyBoard state, Nickname player, RoundAction action) {
    return state.allows(player, action);
  }

  @Override
  public void checkInput(SurveyBoard state, Nickname player, RoundAction action, RoundInput input) {
    switch (action) {
      case ANSWER -> rejectLongerThan(MAX_ANSWER_LENGTH, input, "Die Antwort ist zu lang.");
      case SUGGEST -> rejectLongerThan(MAX_SUGGESTION_LENGTH, input, "Der Vorschlag ist zu lang.");
      case ACCEPT_ANSWER -> rejectSlotNotHiddenAtCorrection(state, input);
      case BUZZ, DRAW -> {}
    }
  }

  private static void rejectSlotNotHiddenAtCorrection(SurveyBoard state, RoundInput input) {
    if (input.choice() == null) {
      throw new RejectionException("Bitte wähle einen Platz.");
    }
    if (!state.hiddenAtCorrection().contains(input.choice())) {
      throw new RejectionException("Dieser Platz war nicht verdeckt.");
    }
  }

  private static void rejectLongerThan(int maxLength, RoundInput input, String message) {
    if (input.requireText().length() > maxLength) {
      throw new RejectionException(message);
    }
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(SurveyBoard state, Nickname bot, BotLevel level) {
    return SurveyBoardBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      SurveyBoard state, Nickname bot, BotLevel level, BotMind mind) {
    return SurveyBoardBot.thinkingMoveOf(state, bot, level, mind);
  }

  @Override
  public SurveyBoardView viewFor(SurveyBoard state, Viewer viewer) {
    return state.viewFor(viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(SurveyBoard state) {
    return state.timeLimit();
  }

  @Override
  public Optional<Instant> wakeUpAt(SurveyBoard state) {
    return state.wakeUpAt();
  }

  @Override
  public Optional<Instant> resultEndsAt(SurveyBoard state) {
    return state.resultEndsAt();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(SurveyBoard state, Nickname player) {
    return CatalogEntry.at(
        state.questions(),
        state.questionIndex(),
        question ->
            new CatalogEntry(
                question.id(),
                question.question()
                    + " Antworten: "
                    + question.answers().stream()
                        .map(CatalogAnswer::text)
                        .collect(Collectors.joining(", "))));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(SurveyBoard state) {
    return state.pointsOnceOver();
  }

  private List<CatalogCategory> categories() {
    Instant now = clock.instant();
    ReadCategories read = lastRead;
    if (read == null || !now.isBefore(read.readAt().plus(CATEGORIES_STAY_FRESH))) {
      read = new ReadCategories(catalog.categories(), now);
      lastRead = read;
    }
    return read.categories();
  }
}
