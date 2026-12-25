package de.friendsduel.round.posterround;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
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
import de.friendsduel.round.posterround.PosterRound.Answering;
import de.friendsduel.round.posterround.PosterRound.Guesses;
import de.friendsduel.round.posterround.PosterRound.Over;
import de.friendsduel.round.posterround.PosterRound.Playing;
import de.friendsduel.round.posterround.PosterRound.Poster;
import de.friendsduel.round.posterround.PosterRound.Resolved;
import de.friendsduel.round.posterround.PosterRound.Revealing;
import de.friendsduel.round.posterround.PosterRound.Solved;
import de.friendsduel.round.posterround.PosterRound.Unavailable;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterBuzzed;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterHelpShown;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterPointsDropped;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterSolved;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterTitleWrong;
import de.friendsduel.round.posterround.PosterRoundEffect.PosterUnsolved;
import de.friendsduel.round.posterround.own.OwnPosters;
import de.friendsduel.round.posterround.tmdb.Movie;
import de.friendsduel.round.posterround.tmdb.MoviePool;
import de.friendsduel.round.posterround.tmdb.MovieSelection;
import de.friendsduel.round.posterround.tmdb.PosterImage;
import de.friendsduel.round.posterround.tmdb.PosterImageTokens;
import de.friendsduel.round.posterround.tmdb.PosterImages;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class PosterRoundType implements RoundType<PosterRoundSettings, PosterRound> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Filmplakat wird Quadrat für Quadrat aufgedeckt. Wer zuerst buzzert und den richtigen Titel nennt, holt die Punkte für sein Team.",
          List.of(
              "Ein Filmplakat deckt sich Quadrat für Quadrat auf.",
              "Wer den Film erkennt, buzzert und tippt den Titel.",
              "Je früher der richtige Titel kommt, desto mehr Punkte."),
          Lineup.EVERYONE,
          5);

  private static final Duration UNAVAILABLE_NOTICE = Duration.ofSeconds(5);
  private static final Duration OVERTIME = Duration.ofSeconds(10);
  private static final Duration RESOLUTION = Duration.ofSeconds(5);
  private static final Duration TIME_TO_ANSWER = Duration.ofSeconds(20);
  private static final int MAX_TITLE_LENGTH = 100;
  private static final String IMAGE_PATH = "/poster-images/";

  private final SiteSettings settings;
  private final OwnPosters ownPosters;
  private final MoviePool movies;
  private final PosterImageTokens tokens;
  private final PosterImages images;

  PosterRoundType(
      SiteSettings settings,
      OwnPosters ownPosters,
      MoviePool movies,
      PosterImageTokens tokens,
      PosterImages images) {
    this.settings = settings;
    this.ownPosters = ownPosters;
    this.movies = movies;
    this.tokens = tokens;
    this.images = images;
  }

  @Override
  public String id() {
    return "posterRound";
  }

  @Override
  public String name() {
    return "Filmplakate";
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
  public Optional<Record> settingsChoices() {
    return Optional.of(new PosterRoundChoices(settings.tmdbApiKey().isPresent()));
  }

  @Override
  public PosterRoundSettings defaultSettings() {
    return new PosterRoundSettings(
        5, PosterReveal.TILES, 30, true, 20, 4, PosterMovies.POPULAR, null, null, PosterSource.OWN);
  }

  @Override
  public Class<PosterRoundSettings> settingsType() {
    return PosterRoundSettings.class;
  }

  @Override
  public Class<PosterRound> stateType() {
    return PosterRound.class;
  }

  @Override
  public PosterRound start(PosterRoundSettings settings, RoundStart start) {
    List<Movie> picked =
        switch (settings.source()) {
          case OWN -> ownPosters.pick(selectionOf(settings), settings.posterCount(), start.seed());
          case TMDB -> movies.pick(selectionOf(settings), settings.posterCount(), start.seed());
        };
    if (picked.isEmpty()) {
      return new Unavailable(new TimeLimit(start.at(), start.at().plus(UNAVAILABLE_NOTICE)));
    }
    var random = new Random(start.seed());
    List<Poster> posters =
        picked.stream()
            .map(movie ->
                new Poster(
                    movie.id(),
                    movie.title(),
                    movie.originalTitle(),
                    movie.posterPath(),
                    helpTitlesOf(movie, picked, settings, random),
                    random.nextLong(),
                    movie.alsoAccepted()))
            .toList();
    images.preload(posters.stream().map(poster -> imageOf(poster, settings.reveal(), 0)).toList());
    return new Playing(
        settings, start.teams(), posters, 0, Revealing.beginningAt(start.at(), settings), Map.of());
  }

  private List<String> helpTitlesOf(
      Movie movie, List<Movie> round, PosterRoundSettings settings, Random random) {
    if (!settings.help()) {
      return List.of();
    }
    var titles = new ArrayList<String>();
    titles.add(movie.title());
    MovieSelection selection = selectionOf(settings);
    int others = settings.helpOptions() - 1;
    List<Movie> distractors =
        switch (settings.source()) {
          case OWN -> ownPosters.distractorsFor(movie, round, selection, others, random.nextLong());
          case TMDB -> movies.distractorsFor(movie, round, selection, others, random.nextLong());
        };
    distractors.forEach(distractor -> titles.add(distractor.title()));
    Collections.shuffle(titles, random);
    return List.copyOf(titles);
  }

  @Override
  public RoundStep<PosterRound> handle(PosterRound state, RoundEvent event) {
    return switch (state) {
      case Unavailable unavailable when event instanceof TimeUp ->
          RoundStep.withoutEffects(new Over(Map.of(), true));
      case Playing playing -> playing(playing, event);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<PosterRound> playing(Playing playing, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.BUZZ
              && playing.phase() instanceof Revealing revealing ->
          buzzed(playing, revealing, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER
              && playing.phase() instanceof Answering answering ->
          answered(playing, answering, Objects.requireNonNull(acted.input().text()), acted.at());
      case WakeUp wakeUp when playing.phase() instanceof Revealing revealing ->
          revealedFurther(playing, revealing, wakeUp.at());
      case TimeUp timeUp when playing.phase() instanceof Revealing ->
          unsolved(playing, timeUp.at(), List.of());
      case TimeUp timeUp when playing.phase() instanceof Answering answering ->
          timedOut(playing, answering, timeUp.at());
      case TimeUp timeUp when playing.phase() instanceof Resolved ->
          RoundStep.withoutEffects(
              playing.isLastPoster()
                  ? new Over(playing.scores(), false, playing.poster())
                  : playing.next(timeUp.at()));
      case PlayerLeft left when playing.phase() instanceof Revealing revealing ->
          revealingOnUnlessAllLockedOut(
              playing.without(left.player()), revealing, left.at(), List.of());
      case PlayerLeft left -> RoundStep.withoutEffects(playing.without(left.player()));
      default -> RoundStep.withoutEffects(playing);
    };
  }

  private static RoundStep<PosterRound> revealedFurther(
      Playing playing, Revealing revealing, Instant at) {
    Revealing later = revealing.at(at, playing.settings());
    int pointsBefore = pointsAt(playing, revealing.stage(), revealing.helpShown());
    int pointsNow = pointsAt(playing, later.stage(), later.helpShown());
    List<RoundEffect> effects;
    if (later.helpShown() && !revealing.helpShown()) {
      effects = List.of(new ForEveryone(new PosterHelpShown()));
    } else if (pointsNow < pointsBefore) {
      effects = List.of(new ForEveryone(new PosterPointsDropped(pointsNow)));
    } else {
      effects = List.of();
    }
    return new RoundStep<>(playing.in(later), effects);
  }

  private static int pointsAt(Playing playing, int stage, boolean helpShown) {
    return Reveal.pointsAt(playing.settings().reveal(), stage, helpShown);
  }

  private static RoundStep<PosterRound> buzzed(
      Playing playing, Revealing revealing, PlayerActed acted) {
    Revealing now = revealing.at(acted.at(), playing.settings());
    var answering =
        new Answering(
            acted.player(),
            playing.teamOf(acted.player()).orElseThrow(),
            now.revealStartedAt(),
            now.stage(),
            now.helpShown(),
            new TimeLimit(acted.at(), acted.at().plus(TIME_TO_ANSWER)),
            now.guesses());
    return new RoundStep<>(
        playing.in(answering), List.of(new ForEveryone(new PosterBuzzed(acted.player().value()))));
  }

  private static RoundStep<PosterRound> answered(
      Playing playing, Answering answering, String title, Instant at) {
    Poster poster = playing.poster();
    return poster.isCalled(title)
        ? solved(playing, answering, at)
        : wrong(playing, answering, title, at);
  }

  private static RoundStep<PosterRound> solved(Playing playing, Answering answering, Instant at) {
    int points = pointsAt(playing, answering.stage(), answering.helpShown());
    return new RoundStep<>(
        playing
            .scoring(answering.team(), points)
            .in(
                new Resolved(
                    resolutionFrom(at),
                    new Solved(answering.answerer(), answering.team(), points))),
        List.of(
            new ForEveryone(
                new PosterSolved(
                    answering.answerer().value(),
                    answering.team(),
                    points,
                    playing.poster().title()))));
  }

  private static RoundStep<PosterRound> wrong(
      Playing playing, Answering answering, String title, Instant at) {
    return revealingOnUnlessAllLockedOut(
        playing,
        answering.revealingOnAt(at, answering.guesses().wrong(answering.answerer(), title)),
        at,
        List.of(new ForEveryone(new PosterTitleWrong(answering.answerer().value(), title))));
  }

  private static RoundStep<PosterRound> timedOut(Playing playing, Answering answering, Instant at) {
    return revealingOnUnlessAllLockedOut(
        playing,
        answering.revealingOnAt(at, answering.guesses().lockingOut(answering.answerer())),
        at,
        List.of());
  }

  private static RoundStep<PosterRound> revealingOnUnlessAllLockedOut(
      Playing playing, Revealing revealing, Instant at, List<RoundEffect> effects) {
    boolean allLockedOut =
        playing.teams().values().stream()
            .flatMap(List::stream)
            .allMatch(revealing.guesses().lockedOut()::contains);
    return allLockedOut
        ? unsolved(playing, at, effects)
        : new RoundStep<>(playing.in(revealing), effects);
  }

  private static RoundStep<PosterRound> unsolved(
      Playing playing, Instant at, List<RoundEffect> effectsBefore) {
    return new RoundStep<>(
        playing.in(new Resolved(resolutionFrom(at), null)),
        Stream.concat(
                effectsBefore.stream(),
                Stream.of(new ForEveryone(new PosterUnsolved(playing.poster().title()))))
            .toList());
  }

  private static TimeLimit resolutionFrom(Instant at) {
    return new TimeLimit(at, at.plus(RESOLUTION));
  }

  @Override
  public boolean allows(PosterRound state, Nickname player, RoundAction action) {
    if (!(state instanceof Playing playing)) {
      return false;
    }
    return switch (action) {
      case BUZZ ->
          playing.phase() instanceof Revealing revealing
              && playing.teamOf(player).isPresent()
              && !revealing.guesses().lockedOut().contains(player);
      case ANSWER ->
          playing.phase() instanceof Answering answering && answering.answerer().equals(player);
      case SUGGEST, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(PosterRound state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER && input.requireText().length() > MAX_TITLE_LENGTH) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
  }

  @Override
  public PosterRoundView viewFor(PosterRound state, Viewer viewer) {
    return switch (state) {
      case Unavailable unavailable -> withoutPoster(PosterPhase.UNAVAILABLE, Map.of());
      case Playing playing -> viewOf(playing);
      case Over over ->
          withoutPoster(
              over.withoutPosters() ? PosterPhase.UNAVAILABLE : PosterPhase.OVER, over.points());
    };
  }

  @Override
  public Optional<TimeLimit> timeLimit(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.of(unavailable.timeLimit());
      case Playing playing -> Optional.of(timeLimitOf(playing));
      case Over over -> Optional.empty();
    };
  }

  private static TimeLimit timeLimitOf(Playing playing) {
    return switch (playing.phase()) {
      case Revealing revealing ->
          new TimeLimit(
              revealing.revealStartedAt(),
              revealing
                  .revealStartedAt()
                  .plusSeconds(playing.settings().secondsUntilSharp())
                  .plus(OVERTIME));
      case Answering answering -> answering.timeLimit();
      case Resolved resolved -> resolved.timeLimit();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(PosterRound state) {
    if (!(state instanceof Playing playing && playing.phase() instanceof Revealing revealing)) {
      return Optional.empty();
    }
    Optional<Instant> nextStage =
        Reveal.nextStageAfter(
                playing.settings().reveal(),
                revealing.stage(),
                playing.settings().secondsUntilSharp())
            .map(revealing.revealStartedAt()::plus);
    return Stream.of(nextStage, revealing.helpAt(playing.settings()))
        .flatMap(Optional::stream)
        .min(Comparator.naturalOrder());
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(PosterRound state, Nickname bot, BotLevel level) {
    return PosterRoundBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<Instant> resultEndsAt(PosterRound state) {
    return state instanceof Playing playing && playing.phase() instanceof Resolved resolved
        ? Optional.of(resolved.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(PosterRound state, Nickname player) {
    return switch (state) {
      case Unavailable unavailable -> List.of();
      case Playing playing -> List.of(entryOf(playing.poster()));
      case Over over -> over.last() == null ? List.of() : List.of(entryOf(over.last()));
    };
  }

  private static CatalogEntry entryOf(Poster poster) {
    return new CatalogEntry(String.valueOf(poster.tmdbId()), poster.title());
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PosterRound state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.empty();
      case Playing playing -> Optional.empty();
      case Over over -> Optional.of(over.points());
    };
  }

  private static PosterRoundView withoutPoster(PosterPhase phase, Map<Team, Integer> scores) {
    // Only posters from TMDB can be unavailable.
    return new PosterRoundView(
        phase,
        0,
        0,
        null,
        0,
        null,
        phase == PosterPhase.UNAVAILABLE,
        0,
        null,
        null,
        List.of(),
        List.of(),
        null,
        null,
        scores);
  }

  private PosterRoundView viewOf(Playing playing) {
    return switch (playing.phase()) {
      case Revealing revealing ->
          viewOf(
              playing,
              PosterPhase.REVEALING,
              revealing.stage(),
              pointsAt(playing, revealing.stage(), revealing.helpShown()),
              null,
              null,
              revealing.guesses(),
              helpTitlesIf(revealing.helpShown(), playing),
              null);
      case Answering answering ->
          viewOf(
              playing,
              PosterPhase.ANSWERING,
              answering.stage(),
              pointsAt(playing, answering.stage(), answering.helpShown()),
              answering.answerer().value(),
              answering.team(),
              answering.guesses(),
              helpTitlesIf(answering.helpShown(), playing),
              null);
      case Resolved resolved ->
          viewOf(
              playing,
              PosterPhase.RESOLVED,
              Reveal.sharpStageOf(playing.settings().reveal()),
              0,
              null,
              null,
              Guesses.NONE,
              null,
              solutionOf(playing, resolved));
    };
  }

  private PosterRoundView viewOf(
      Playing playing,
      PosterPhase phase,
      int stage,
      int pointsNow,
      @Nullable String answering,
      @Nullable Team answeringTeam,
      Guesses guesses,
      @Nullable List<String> options,
      @Nullable PosterSolution solution) {
    PosterReveal reveal = playing.settings().reveal();
    return new PosterRoundView(
        phase,
        playing.current() + 1,
        playing.posters().size(),
        imageUrlOf(playing.poster(), reveal, stage),
        stage,
        reveal,
        playing.settings().source() == PosterSource.TMDB,
        pointsNow,
        answering,
        answeringTeam,
        guesses.lockedOut().stream().map(Nickname::value).toList(),
        guesses.wrongTitles().stream()
            .map(wrong -> new PosterGuess(wrong.player().value(), wrong.text()))
            .toList(),
        options,
        solution,
        playing.scores());
  }

  private static @Nullable List<String> helpTitlesIf(boolean helpShown, Playing playing) {
    return helpShown ? playing.poster().helpTitles() : null;
  }

  private static PosterSolution solutionOf(Playing playing, Resolved resolved) {
    Poster poster = playing.poster();
    Solved solved = resolved.solved();
    return solved == null
        ? new PosterSolution(poster.title(), poster.originalTitle(), null, null, 0)
        : new PosterSolution(
            poster.title(),
            poster.originalTitle(),
            solved.player().value(),
            solved.team(),
            solved.points());
  }

  private String imageUrlOf(Poster poster, PosterReveal reveal, int stage) {
    return IMAGE_PATH + tokens.tokenFor(imageOf(poster, reveal, stage));
  }

  private static PosterImage imageOf(Poster poster, PosterReveal reveal, int stage) {
    return new PosterImage(poster.tmdbId(), poster.posterPath(), reveal, stage, poster.tileSeed());
  }

  private static MovieSelection selectionOf(PosterRoundSettings settings) {
    return switch (settings.movies()) {
      case POPULAR -> new MovieSelection.Popular();
      case DECADE -> new MovieSelection.Decade(Objects.requireNonNull(settings.decade()));
      case GENRE -> new MovieSelection.Genre(Objects.requireNonNull(settings.genre()));
    };
  }
}
