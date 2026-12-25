package de.friendsduel.round.picturezoom;

import de.friendsduel.picture.PictureCatalog;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.PicturePack;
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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.picturezoom.PictureAnswerMatcher.Match;
import de.friendsduel.round.picturezoom.PictureZoom.Answering;
import de.friendsduel.round.picturezoom.PictureZoom.Countdown;
import de.friendsduel.round.picturezoom.PictureZoom.Guesses;
import de.friendsduel.round.picturezoom.PictureZoom.Over;
import de.friendsduel.round.picturezoom.PictureZoom.Playing;
import de.friendsduel.round.picturezoom.PictureZoom.Resolving;
import de.friendsduel.round.picturezoom.PictureZoom.Showing;
import de.friendsduel.round.picturezoom.PictureZoom.Solved;
import de.friendsduel.round.picturezoom.PictureZoom.Unavailable;
import de.friendsduel.round.picturezoom.PictureZoomChoices.PictureZoomPack;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureAnswerWrong;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureBuzzed;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureSolved;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureUnsolved;
import de.friendsduel.round.picturezoom.PictureZoomView.PictureZoomGuess;
import de.friendsduel.round.picturezoom.PictureZoomView.PictureZoomSolution;
import de.friendsduel.round.picturezoom.commons.CommonsClient;
import de.friendsduel.round.picturezoom.commons.PictureImage;
import de.friendsduel.round.picturezoom.commons.PictureImageTokens;
import de.friendsduel.round.picturezoom.commons.PictureImages;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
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
class PictureZoomRoundType implements RoundType<PictureZoomSettings, PictureZoom> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Bild zeigt erst nur einen winzigen Ausschnitt und zoomt dann langsam heraus. Wer es erkennt, buzzert und nennt es. Je früher, desto mehr Punkte.",
          List.of(
              "Ein Bild zeigt erst nur einen winzigen Ausschnitt.",
              "Langsam zoomt es heraus, und man erkennt immer mehr.",
              "Wer es erkennt, buzzert und nennt es: Je früher, desto mehr Punkte."),
          Lineup.EVERYONE,
          8);

  static final Duration COUNTDOWN = Duration.ofSeconds(3);
  static final Duration OVERTIME = Duration.ofSeconds(10);
  static final Duration TIME_TO_ANSWER = Duration.ofSeconds(20);
  static final Duration RESOLUTION = Duration.ofSeconds(8);
  static final Duration UNAVAILABLE_NOTICE = Duration.ofSeconds(5);
  static final int OVERTIME_POINTS = 10;
  static final int MAX_ANSWER_LENGTH = 60;
  static final String IMAGE_PATH = "/picture-images/";

  private final PictureCatalog catalog;
  private final PictureAvailability availability;
  private final PictureImageTokens tokens;
  private final Preloader preloader;
  private final Shown shown;

  /** Starts loading the originals of a round's pictures in the background. */
  interface Preloader {
    void preload(List<String> files);
  }

  /** The section of a picture as the players see it, for bots that look at it. */
  interface Shown {
    Optional<byte[]> jpegOf(PictureImage image);
  }

  @Autowired
  PictureZoomRoundType(PictureCatalog catalog, PictureImages images, PictureImageTokens tokens) {
    this(catalog, images, tokens, images::preload, images::jpegOf);
  }

  PictureZoomRoundType(
      PictureCatalog catalog,
      PictureAvailability availability,
      PictureImageTokens tokens,
      Preloader preloader,
      Shown shown) {
    this.catalog = catalog;
    this.availability = availability;
    this.tokens = tokens;
    this.preloader = preloader;
    this.shown = shown;
  }

  @Override
  public String id() {
    return "pictureZoom";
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
  public String name() {
    return "Bildzoom";
  }

  @Override
  public boolean offered() {
    return !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return "Der Bildkatalog hat keine Bilder.";
  }

  @Override
  public PictureZoomSettings defaultSettings() {
    return new PictureZoomSettings(5, null, null, 25);
  }

  @Override
  public Class<PictureZoomSettings> settingsType() {
    return PictureZoomSettings.class;
  }

  @Override
  public void checkSettings(PictureZoomSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    PicturePack pack =
        catalog.allPacks().stream()
            .filter(known -> known.id().equals(settings.pack()))
            .findFirst()
            .orElseThrow(
                () -> new RejectionException("Dieses Paket gibt es im Bildkatalog nicht."));
    if (!pack.name().equals(settings.packName())) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new PictureZoomChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new PictureZoomPack(pack.id(), pack.name(), pack.selectablePictures() > 0))
                .toList()));
  }

  @Override
  public Class<PictureZoom> stateType() {
    return PictureZoom.class;
  }

  @Override
  public PictureZoom start(PictureZoomSettings settings, RoundStart start) {
    List<PictureEntry> pictures =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.pictures(), Set.of());
    if (pictures.isEmpty()) {
      return new Over(Map.of(), true);
    }
    pictures.forEach(picture -> catalog.markShown(picture.id()));
    preloader.preload(pictures.stream().map(PictureEntry::file).toList());
    return new Playing(
        settings,
        start.teams(),
        pictures,
        0,
        List.of(),
        countdownFrom(start.at()),
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Countdown countdownFrom(Instant at) {
    return new Countdown(new TimeLimit(at, at.plus(COUNTDOWN)));
  }

  @Override
  public RoundStep<PictureZoom> handle(PictureZoom state, RoundEvent event) {
    return switch (state) {
      case Unavailable unavailable when event instanceof TimeUp ->
          RoundStep.withoutEffects(new Over(Map.of(), true));
      case Playing playing -> playing(playing, event);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private RoundStep<PictureZoom> playing(Playing playing, RoundEvent event) {
    return switch (event) {
      case TimeUp timeUp when playing.phase() instanceof Countdown ->
          RoundStep.withoutEffects(zoomingOrSkipping(playing, timeUp.at()));
      case WakeUp wakeUp when playing.phase() instanceof Showing showing ->
          RoundStep.withoutEffects(
              playing.in(showing.at(wakeUp.at(), playing.settings().secondsToFull())));
      case PlayerActed acted
          when acted.action() == RoundAction.BUZZ && playing.phase() instanceof Showing showing ->
          buzzed(playing, showing, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER
              && playing.phase() instanceof Answering answering ->
          answered(playing, answering, Objects.requireNonNull(acted.input().text()), acted.at());
      case TimeUp timeUp when playing.phase() instanceof Showing showing ->
          unsolved(playing, showing.guesses(), timeUp.at(), List.of());
      case TimeUp timeUp when playing.phase() instanceof Answering answering ->
          lockedOut(playing, answering, timeUp.at());
      case TimeUp timeUp when playing.phase() instanceof Resolving ->
          RoundStep.withoutEffects(nextPicture(playing, timeUp.at()));
      case PlayerLeft left
          when playing.phase() instanceof Answering answering
              && answering.answerer().equals(left.player()) ->
          lockedOut(playing.without(left.player()), answering, left.at());
      case PlayerLeft left when playing.phase() instanceof Showing showing ->
          showingOnUnlessAllLockedOut(
              playing.without(left.player()), showing, left.at(), List.of());
      case PlayerLeft left -> RoundStep.withoutEffects(playing.without(left.player()));
      default -> RoundStep.withoutEffects(playing);
    };
  }

  /** After the countdown: zoom if the picture can be loaded, else go on to the next one. */
  private PictureZoom zoomingOrSkipping(Playing playing, Instant at) {
    if (availability.isLoadable(playing.picture().file())) {
      return playing.in(new Showing(at, 0, Guesses.NONE));
    }
    var skipped = new ArrayList<>(playing.skipped());
    skipped.add(playing.current());
    for (int next = playing.current() + 1; next < playing.pictures().size(); next++) {
      if (availability.isLoadable(playing.pictures().get(next).file())) {
        return playing.at(next, List.copyOf(skipped), countdownFrom(at));
      }
      skipped.add(next);
    }
    Playing allSkipped = playing.at(playing.current(), List.copyOf(skipped), playing.phase());
    return allSkipped.pictureCount() == 0
        ? new Unavailable(new TimeLimit(at, at.plus(UNAVAILABLE_NOTICE)))
        : new Over(playing.scores(), false, playing.picture());
  }

  private static PictureZoom nextPicture(Playing playing, Instant at) {
    int next = playing.current() + 1;
    return next < playing.pictures().size()
        ? playing.at(next, playing.skipped(), countdownFrom(at))
        : new Over(playing.scores(), false, playing.picture());
  }

  private static RoundStep<PictureZoom> buzzed(
      Playing playing, Showing showing, PlayerActed acted) {
    Showing now = showing.at(acted.at(), playing.settings().secondsToFull());
    Team team = playing.teamOf(acted.player()).orElseThrow();
    var answering =
        new Answering(
            acted.player(),
            team,
            now.zoomStartedAt(),
            now.stage(),
            new TimeLimit(acted.at(), acted.at().plus(TIME_TO_ANSWER)),
            now.guesses());
    return new RoundStep<>(
        playing.in(answering),
        List.of(new ForEveryone(new PictureBuzzed(acted.player().value(), team))));
  }

  private static RoundStep<PictureZoom> answered(
      Playing playing, Answering answering, String text, Instant at) {
    Match match = PictureAnswerMatcher.match(text, playing.picture());
    if (match == Match.RIGHT) {
      return solved(playing, answering, at);
    }
    boolean tooGeneral = match == Match.TOO_GENERAL;
    return showingOnUnlessAllLockedOut(
        playing,
        answering.showingOnAt(
            at, answering.guesses().wrong(answering.answerer(), text, tooGeneral)),
        at,
        List.of(
            new ForEveryone(
                new PictureAnswerWrong(answering.answerer().value(), text, tooGeneral))));
  }

  static int pointsAt(int stage) {
    return stage >= ZoomStages.WHOLE ? OVERTIME_POINTS : ZoomStages.pointsAt(stage);
  }

  private static RoundStep<PictureZoom> solved(Playing playing, Answering answering, Instant at) {
    int points = pointsAt(answering.stage());
    return new RoundStep<>(
        playing
            .scoring(answering.team(), points)
            .in(
                new Resolving(
                    resolutionFrom(at),
                    answering.guesses(),
                    new Solved(answering.answerer(), answering.team(), points))),
        List.of(
            new ForEveryone(
                new PictureSolved(answering.answerer().value(), answering.team(), points))));
  }

  private static RoundStep<PictureZoom> lockedOut(
      Playing playing, Answering answering, Instant at) {
    return showingOnUnlessAllLockedOut(
        playing,
        answering.showingOnAt(at, answering.guesses().lockingOut(answering.answerer())),
        at,
        List.of());
  }

  private static RoundStep<PictureZoom> showingOnUnlessAllLockedOut(
      Playing playing, Showing showing, Instant at, List<RoundEffect> effects) {
    return playing.allLockedOut(showing.guesses())
        ? unsolved(playing, showing.guesses(), at, effects)
        : new RoundStep<>(playing.in(showing), effects);
  }

  private static RoundStep<PictureZoom> unsolved(
      Playing playing, Guesses guesses, Instant at, List<RoundEffect> effectsBefore) {
    return new RoundStep<>(
        playing.in(new Resolving(resolutionFrom(at), guesses, null)),
        Stream.concat(effectsBefore.stream(), Stream.of(new ForEveryone(new PictureUnsolved())))
            .toList());
  }

  private static TimeLimit resolutionFrom(Instant at) {
    return new TimeLimit(at, at.plus(RESOLUTION));
  }

  @Override
  public boolean allows(PictureZoom state, Nickname player, RoundAction action) {
    if (!(state instanceof Playing playing)) {
      return false;
    }
    return switch (action) {
      case BUZZ ->
          playing.phase() instanceof Showing showing
              && playing.teamOf(player).isPresent()
              && !showing.guesses().lockedOut().contains(player);
      case ANSWER ->
          playing.phase() instanceof Answering answering && answering.answerer().equals(player);
      default -> false;
    };
  }

  @Override
  public void checkInput(PictureZoom state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER && input.requireText().length() > MAX_ANSWER_LENGTH) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
  }

  @Override
  public Optional<TimeLimit> timeLimit(PictureZoom state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.of(unavailable.timeLimit());
      case Over over -> Optional.empty();
      case Playing playing ->
          Optional.of(
              switch (playing.phase()) {
                case Countdown countdown -> countdown.timeLimit();
                case Showing showing ->
                    new TimeLimit(
                        showing.zoomStartedAt(),
                        showing
                            .zoomStartedAt()
                            .plusSeconds(playing.settings().secondsToFull())
                            .plus(OVERTIME));
                case Answering answering -> answering.timeLimit();
                case Resolving resolving -> resolving.timeLimit();
              });
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(PictureZoom state) {
    if (state instanceof Playing playing
        && playing.phase() instanceof Showing showing
        && !showing.isOvertime()) {
      Duration stage = ZoomStages.stageDuration(playing.settings().secondsToFull());
      return Optional.of(showing.zoomStartedAt().plus(stage.multipliedBy(showing.stage() + 1L)));
    }
    return Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(PictureZoom state, Nickname bot, BotLevel level) {
    return PictureZoomBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      PictureZoom state, Nickname bot, BotLevel level, BotMind mind) {
    return PictureZoomBot.thinkingMoveOf(state, bot, level, mind, shown);
  }

  @Override
  public Optional<Instant> resultEndsAt(PictureZoom state) {
    return state instanceof Playing playing && playing.phase() instanceof Resolving resolving
        ? Optional.of(resolving.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(PictureZoom state, Nickname player) {
    return switch (state) {
      case Unavailable unavailable -> List.of();
      case Playing playing -> List.of(entryOf(playing.picture()));
      case Over over -> over.last() == null ? List.of() : List.of(entryOf(over.last()));
    };
  }

  private static CatalogEntry entryOf(PictureEntry picture) {
    return new CatalogEntry(picture.id(), picture.answer());
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PictureZoom state) {
    return state instanceof Over over ? Optional.of(over.points()) : Optional.empty();
  }

  @Override
  public PictureZoomView viewFor(PictureZoom state, Viewer viewer) {
    return switch (state) {
      case Unavailable unavailable -> withoutPicture(ZoomPhase.UNAVAILABLE, Map.of());
      case Over over ->
          withoutPicture(
              over.withoutPictures() && over.points().isEmpty()
                  ? ZoomPhase.UNAVAILABLE
                  : ZoomPhase.OVER,
              over.points());
      case Playing playing -> viewOf(playing);
    };
  }

  private static PictureZoomView withoutPicture(ZoomPhase phase, Map<Team, Integer> scores) {
    return new PictureZoomView(
        phase, 0, 0, 0, 0, null, null, null, 0, null, null, List.of(), List.of(), null, scores);
  }

  private PictureZoomView viewOf(Playing playing) {
    double stageSeconds =
        ZoomStages.stageDuration(playing.settings().secondsToFull()).toMillis() / 1000.0;
    return switch (playing.phase()) {
      case Countdown countdown ->
          zoomView(playing, ZoomPhase.COUNTDOWN, 0, stageSeconds, null, null, Guesses.NONE, null);
      case Showing showing ->
          zoomView(
              playing,
              showing.isOvertime() ? ZoomPhase.OVERTIME : ZoomPhase.ZOOMING,
              showing.stage(),
              stageSeconds,
              null,
              null,
              showing.guesses(),
              null);
      case Answering answering ->
          zoomView(
              playing,
              ZoomPhase.ANSWERING,
              answering.stage(),
              stageSeconds,
              answering.answerer().value(),
              answering.team(),
              answering.guesses(),
              null);
      case Resolving resolving ->
          zoomView(
              playing,
              ZoomPhase.RESOLVING,
              ZoomStages.WHOLE,
              stageSeconds,
              null,
              null,
              resolving.guesses(),
              solutionOf(playing.picture(), resolving.solved()));
    };
  }

  private PictureZoomView zoomView(
      Playing playing,
      ZoomPhase phase,
      int stage,
      double stageSeconds,
      @Nullable String answering,
      @Nullable Team answeringTeam,
      Guesses guesses,
      @Nullable PictureZoomSolution solution) {
    PictureEntry picture = playing.picture();
    boolean zooming = phase == ZoomPhase.ZOOMING || phase == ZoomPhase.COUNTDOWN;
    boolean hasNext = zooming && stage < ZoomStages.WHOLE;
    return new PictureZoomView(
        phase,
        playing.pictureNumber(),
        playing.pictureCount(),
        stage,
        stageSeconds,
        imageUrlOf(picture, stage),
        hasNext ? imageUrlOf(picture, stage + 1) : null,
        hasNext ? ZoomStages.frameInNext(stage, picture.focusX(), picture.focusY()) : null,
        phase == ZoomPhase.RESOLVING ? 0 : pointsAt(stage),
        answering,
        answeringTeam,
        guesses.lockedOut().stream().map(Nickname::value).toList(),
        guesses.wrongAnswers().stream()
            .map(wrong ->
                new PictureZoomGuess(wrong.player().value(), wrong.text(), wrong.tooGeneral()))
            .toList(),
        solution,
        playing.scores());
  }

  private static PictureZoomSolution solutionOf(PictureEntry picture, @Nullable Solved solved) {
    return new PictureZoomSolution(
        picture.answer(),
        solved == null ? null : solved.player().value(),
        solved == null ? null : solved.team(),
        solved == null ? 0 : solved.points(),
        picture.author(),
        picture.licence(),
        picture.licenceUrl(),
        CommonsClient.filePageOf(picture.file()));
  }

  private String imageUrlOf(PictureEntry picture, int stage) {
    return IMAGE_PATH + tokens.tokenFor(imageOf(picture, stage));
  }

  static PictureImage imageOf(PictureEntry picture, int stage) {
    return new PictureImage(picture.file(), picture.focusX(), picture.focusY(), stage);
  }
}
