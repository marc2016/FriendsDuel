package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingCatalog;
import de.friendsduel.drawing.DrawingPack;
import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.drawing.Sheet;
import de.friendsduel.drawing.StrokePiece;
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
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.drawingguess.DrawingGuessChoices.DrawingGuessChoicePack;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingCleared;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingGuessed;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingSolved;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingStroked;
import de.friendsduel.round.drawingguess.DrawingGuessEffect.DrawingUnsolved;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessEntry;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessPhase;
import de.friendsduel.round.drawingguess.DrawingGuessView.DrawingGuessResult;
import de.friendsduel.round.drawingguess.GuessJudge.Verdict;
import de.friendsduel.round.drawingguess.PicturePhase.Drawing;
import de.friendsduel.round.drawingguess.PicturePhase.Over;
import de.friendsduel.round.drawingguess.PicturePhase.PictureResult;
import de.friendsduel.round.drawingguess.PicturePhase.Preparing;
import de.friendsduel.round.drawingguess.PicturePhase.Revealing;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
class DrawingGuessRoundType implements RoundType<DrawingGuessSettings, DrawingGuess> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Einer zeichnet einen Begriff auf dem Handy, alle sehen jeden Strich sofort. Zuerst rät das eigene Team, dann darf das andere Team stehlen. Je schneller, desto mehr Punkte.",
          List.of(
              "Einer zeichnet einen geheimen Begriff auf dem Handy.",
              "Sein Team sieht jeden Strich sofort und rät.",
              "Weiß es keiner, darf das andere Team stehlen."),
          Lineup.TEAM_VS_TEAM,
          7);

  static final int GO = 1;
  static final int SWAP = 2;
  static final int CLEAR = 3;
  static final Duration PREPARATION = Duration.ofSeconds(8);
  static final Duration REVEAL = Duration.ofSeconds(6);
  static final int MAX_GUESS_LENGTH = 40;
  private static final String NOT_ALLOWED = "Das ist gerade nicht erlaubt.";

  private final DrawingCatalog catalog;

  DrawingGuessRoundType(DrawingCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "drawingGuess";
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
  public String name() {
    return "Zeichnen & Raten";
  }

  @Override
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return "Im Katalog ist kein Zeichenbegriff eingeschaltet.";
  }

  @Override
  public DrawingGuessSettings defaultSettings() {
    return new DrawingGuessSettings(2, null, null, null, 80, 30, 10);
  }

  @Override
  public Class<DrawingGuessSettings> settingsType() {
    return DrawingGuessSettings.class;
  }

  @Override
  public void checkSettings(DrawingGuessSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    DrawingPack pack =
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
        new DrawingGuessChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new DrawingGuessChoicePack(pack.id(), pack.name(), pack.selectableTerms() > 0))
                .toList()));
  }

  @Override
  public Class<DrawingGuess> stateType() {
    return DrawingGuess.class;
  }

  @Override
  public DrawingGuess start(DrawingGuessSettings settings, RoundStart start) {
    List<Team> order = new ArrayList<>();
    for (int turn = 0; turn < settings.picturesPerTeam(); turn++) {
      for (Team team : List.of(Team.RED, Team.BLUE)) {
        if (!start.teams().getOrDefault(team, List.of()).isEmpty()) {
          order.add(team);
        }
      }
    }
    List<DrawingTerm> terms =
        order.isEmpty()
            ? List.of()
            : catalog.pick(
                Optional.ofNullable(settings.pack()),
                Optional.ofNullable(settings.difficulty()),
                order.size() * 2,
                Set.of());
    terms.forEach(term -> catalog.markDrawn(term.id()));
    int pictureCount = Math.min(order.size(), terms.size());
    List<Picture> pictures = new ArrayList<>();
    for (int index = 0; index < pictureCount; index++) {
      pictures.add(new Picture(order.get(index), terms.get(index)));
    }
    Map<Team, Integer> noPoints = new EnumMap<>(Team.class);
    noPoints.put(Team.RED, 0);
    noPoints.put(Team.BLUE, 0);
    DrawingGuess fresh =
        new DrawingGuess(
            settings,
            start.teams(),
            List.of(),
            pictures,
            terms.subList(pictureCount, terms.size()),
            0,
            Map.of(),
            new Over(),
            Sheet.empty(),
            List.of(),
            noPoints);
    return pictureFrom(fresh, 0, start.at());
  }

  // Prepares the first picture from the index on whose team still has a player, or ends.
  private static DrawingGuess pictureFrom(DrawingGuess state, int index, Instant at) {
    for (int next = index; next < state.pictures().size(); next++) {
      Team team = state.pictures().get(next).team();
      Optional<Nickname> drawer = state.nextDrawerOf(team);
      if (drawer.isPresent()) {
        return state.atPicture(
            next,
            team,
            drawer.get(),
            new Preparing(drawer.get(), new TimeLimit(at, at.plus(PREPARATION)), false));
      }
    }
    return state.over(state.pictures().size());
  }

  @Override
  public RoundStep<DrawingGuess> handle(DrawingGuess state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when acted.action() == RoundAction.DRAW -> drawn(state, acted);
      case PlayerActed acted when acted.action() == RoundAction.ANSWER -> guessed(state, acted);
      case PlayerActed acted -> RoundStep.withoutEffects(state);
      case WakeUp wakeUp when state.phase() instanceof Drawing drawing && !drawing.stealing() ->
          RoundStep.withoutEffects(
              state.in(new Drawing(drawing.drawer(), drawing.timeLimit(), true)));
      case WakeUp wakeUp -> RoundStep.withoutEffects(state);
      case TimeUp timeUp -> timedOut(state, timeUp.at());
      case PlayerLeft left -> left(state, left);
    };
  }

  private static RoundStep<DrawingGuess> drawn(DrawingGuess state, PlayerActed acted) {
    RoundInput input = acted.input();
    if (state.phase() instanceof Preparing preparing) {
      if (Objects.equals(input.choice(), SWAP)) {
        return RoundStep.withoutEffects(
            state
                .withSwappedTerm()
                .in(new Preparing(preparing.drawer(), preparing.timeLimit(), true)));
      }
      return RoundStep.withoutEffects(drawingFrom(state, preparing.drawer(), acted.at()));
    }
    if (Objects.equals(input.choice(), CLEAR)) {
      return new RoundStep<>(
          state.with(Sheet.empty()), List.of(new ForEveryone(new DrawingCleared())));
    }
    StrokePiece piece = StrokePiece.read(Objects.requireNonNull(input.text()));
    return RoundStep.light(
        state.with(state.sheet().with(piece)),
        List.of(new ForEveryone(new DrawingStroked(state.pictureIndex() + 1, piece.text()))));
  }

  private static DrawingGuess drawingFrom(DrawingGuess state, Nickname drawer, Instant at) {
    Team team = state.picture().team();
    boolean stealing =
        state.settings().ownTeamSeconds() == 0 || !state.hasGuesserBesides(team, drawer);
    return state.in(
        new Drawing(
            drawer, new TimeLimit(at, at.plusSeconds(state.settings().secondsToDraw())), stealing));
  }

  private static RoundStep<DrawingGuess> guessed(DrawingGuess state, PlayerActed acted) {
    if (!(state.phase() instanceof Drawing drawing)) {
      return RoundStep.withoutEffects(state);
    }
    Nickname player = acted.player();
    Team team = state.teamOf(player).orElseThrow();
    String text = Objects.requireNonNull(acted.input().text());
    Verdict verdict = GuessJudge.judge(text, state.picture().term());
    if (verdict == Verdict.CORRECT) {
      int points =
          PictureScoring.pointsFor(state.settings().points(), drawing.timeLimit(), acted.at());
      return revealed(
          state.withPointsFor(team, points),
          drawing.drawer(),
          new PictureResult(player, team, points),
          acted.at(),
          new DrawingSolved(
              player.value(), team, state.picture().team(), points, state.picture().term().term()));
    }
    boolean near = verdict == Verdict.NEAR;
    return new RoundStep<>(
        state.with(new Guess(player, team, text, near, acted.at())),
        List.of(
            new ForEveryone(new DrawingGuessed(player.value(), team, near ? null : text, near))));
  }

  private static RoundStep<DrawingGuess> revealed(
      DrawingGuess state, Nickname drawer, PictureResult result, Instant at, Record effect) {
    return new RoundStep<>(
        state.in(new Revealing(drawer, new TimeLimit(at, at.plus(REVEAL)), result)),
        List.of(new ForEveryone(effect)));
  }

  private static RoundStep<DrawingGuess> unsolved(DrawingGuess state, Nickname drawer, Instant at) {
    return revealed(
        state,
        drawer,
        new PictureResult(null, null, 0),
        at,
        new DrawingUnsolved(state.picture().team(), state.picture().term().term()));
  }

  private static RoundStep<DrawingGuess> timedOut(DrawingGuess state, Instant at) {
    return switch (state.phase()) {
      case Preparing preparing ->
          RoundStep.withoutEffects(drawingFrom(state, preparing.drawer(), at));
      case Drawing drawing -> unsolved(state, drawing.drawer(), at);
      case Revealing revealing ->
          RoundStep.withoutEffects(pictureFrom(state, state.pictureIndex() + 1, at));
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<DrawingGuess> left(DrawingGuess state, PlayerLeft left) {
    if (state.phase() instanceof Over || state.left().contains(left.player())) {
      return RoundStep.withoutEffects(state);
    }
    DrawingGuess without = state.withLeft(left.player());
    return switch (without.phase()) {
      case Preparing preparing when preparing.drawer().equals(left.player()) ->
          unsolved(without, preparing.drawer(), left.at());
      case Drawing drawing when drawing.drawer().equals(left.player()) ->
          unsolved(without, drawing.drawer(), left.at());
      case Drawing drawing
          when !drawing.stealing()
              && !without.hasGuesserBesides(without.picture().team(), drawing.drawer()) ->
          RoundStep.withoutEffects(
              without.in(new Drawing(drawing.drawer(), drawing.timeLimit(), true)));
      default -> RoundStep.withoutEffects(without);
    };
  }

  @Override
  public boolean allows(DrawingGuess state, Nickname player, RoundAction action) {
    return switch (action) {
      case DRAW ->
          (state.phase() instanceof Preparing || state.phase() instanceof Drawing)
              && player.equals(state.drawer());
      case ANSWER -> state.phase() instanceof Drawing drawing && state.mayGuess(player, drawing);
      case BUZZ, SUGGEST, ACCEPT_ANSWER -> false;
    };
  }

  @Override
  public void checkInput(
      DrawingGuess state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER) {
      if (input.text() == null) {
        throw new RejectionException("Bitte gib einen Tipp ein.");
      }
      if (input.text().length() > MAX_GUESS_LENGTH) {
        throw new RejectionException("Der Tipp ist zu lang.");
      }
      return;
    }
    if (action != RoundAction.DRAW) {
      return;
    }
    if (state.phase() instanceof Preparing preparing) {
      checkPreparing(state, preparing, input);
      return;
    }
    if (input.choice() != null) {
      if (input.choice() != CLEAR) {
        throw new RejectionException(NOT_ALLOWED);
      }
      return;
    }
    if (input.text() == null) {
      throw new RejectionException(NOT_ALLOWED);
    }
    state.sheet().requireRoomFor(StrokePiece.read(input.text()));
  }

  private static void checkPreparing(DrawingGuess state, Preparing preparing, RoundInput input) {
    if (input.text() != null || input.choice() == null) {
      throw new RejectionException(NOT_ALLOWED);
    }
    if (input.choice() == SWAP) {
      if (preparing.swapped() || state.spares().isEmpty()) {
        throw new RejectionException("Es gibt keinen anderen Begriff mehr.");
      }
    } else if (input.choice() != GO) {
      throw new RejectionException(NOT_ALLOWED);
    }
  }

  @Override
  public Record viewFor(DrawingGuess state, Viewer viewer) {
    Optional<Nickname> you =
        viewer instanceof Viewer.Player player ? Optional.of(player.nickname()) : Optional.empty();
    boolean isDrawer = you.isPresent() && you.get().equals(state.drawer());
    PicturePhase phase = state.phase();
    boolean over = phase instanceof Over;
    String term =
        !over && (phase instanceof Revealing || isDrawer) ? state.picture().term().term() : null;
    boolean stealing = phase instanceof Drawing drawing && drawing.stealing();
    return new DrawingGuessView(
        over ? state.pictures().size() : state.pictureIndex() + 1,
        state.pictures().size(),
        phaseOf(phase),
        state.drawer() == null ? null : state.drawer().value(),
        over ? null : state.picture().team(),
        term,
        isDrawer
            && phase instanceof Preparing preparing
            && !preparing.swapped()
            && !state.spares().isEmpty(),
        stealing,
        state.settings().secondsToDraw() - state.settings().ownTeamSeconds(),
        state.sheet().texts(),
        state.guesses().stream()
            .map(guess ->
                new DrawingGuessEntry(
                    guess.player().value(),
                    guess.team(),
                    guess.near() ? null : guess.text(),
                    guess.near()))
            .toList(),
        state.guesses().stream()
            .filter(guess -> guess.near() && you.filter(guess.player()::equals).isPresent())
            .map(Guess::text)
            .toList(),
        state.points().getOrDefault(Team.RED, 0),
        state.points().getOrDefault(Team.BLUE, 0),
        phase instanceof Revealing revealing
            ? new DrawingGuessResult(
                revealing.result().guesser() == null ? null : revealing.result().guesser().value(),
                revealing.result().team(),
                revealing.result().points())
            : null);
  }

  private static DrawingGuessPhase phaseOf(PicturePhase phase) {
    return switch (phase) {
      case Preparing preparing -> DrawingGuessPhase.PREPARING;
      case Drawing drawing -> DrawingGuessPhase.DRAWING;
      case Revealing revealing -> DrawingGuessPhase.REVEALING;
      case Over over -> DrawingGuessPhase.OVER;
    };
  }

  @Override
  public Optional<TimeLimit> timeLimit(DrawingGuess state) {
    return switch (state.phase()) {
      case Preparing preparing -> Optional.of(preparing.timeLimit());
      case Drawing drawing -> Optional.of(drawing.timeLimit());
      case Revealing revealing -> Optional.of(revealing.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(DrawingGuess state) {
    return state.phase() instanceof Drawing drawing && !drawing.stealing()
        ? Optional.of(drawing.timeLimit().start().plusSeconds(state.settings().ownTeamSeconds()))
        : Optional.empty();
  }

  @Override
  public boolean thinkingBotsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      DrawingGuess state, Nickname bot, BotLevel level, BotMind mind) {
    return DrawingGuessBot.moveOf(state, bot, level, mind);
  }

  @Override
  public Optional<Instant> resultEndsAt(DrawingGuess state) {
    return state.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(DrawingGuess state, Nickname player) {
    return CatalogEntry.at(
        state.pictures(),
        // Once the round is over, the index stands behind the last picture.
        Math.min(state.pictureIndex(), state.pictures().size() - 1),
        picture -> new CatalogEntry(picture.term().id(), picture.term().term()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(DrawingGuess state) {
    return state.phase() instanceof Over ? Optional.of(state.points()) : Optional.empty();
  }
}
