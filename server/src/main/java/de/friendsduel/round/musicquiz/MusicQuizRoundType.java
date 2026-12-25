package de.friendsduel.round.musicquiz;

import de.friendsduel.music.MusicCatalog;
import de.friendsduel.music.MusicPack;
import de.friendsduel.music.Song;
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
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.musicquiz.MusicQuiz.Answering;
import de.friendsduel.round.musicquiz.MusicQuiz.Guesses;
import de.friendsduel.round.musicquiz.MusicQuiz.Listening;
import de.friendsduel.round.musicquiz.MusicQuiz.Loading;
import de.friendsduel.round.musicquiz.MusicQuiz.Over;
import de.friendsduel.round.musicquiz.MusicQuiz.Revealing;
import de.friendsduel.round.musicquiz.MusicQuiz.Running;
import de.friendsduel.round.musicquiz.MusicQuiz.SongPhase;
import de.friendsduel.round.musicquiz.MusicQuiz.Unavailable;
import de.friendsduel.round.musicquiz.MusicQuiz.Winner;
import de.friendsduel.round.musicquiz.MusicQuiz.WrongAnswer;
import de.friendsduel.round.musicquiz.MusicQuizChoices.MusicQuizChoicePack;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicAnswerAccepted;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicBuzzed;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicSnippetStarted;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicSolved;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicUnsolved;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicWrongAnswer;
import de.friendsduel.round.musicquiz.MusicQuizView.MusicQuizReveal;
import de.friendsduel.round.musicquiz.MusicQuizView.MusicQuizWrongAnswer;
import de.friendsduel.round.musicquiz.deezer.MusicMedia;
import de.friendsduel.round.musicquiz.deezer.MusicSnippets;
import de.friendsduel.round.musicquiz.deezer.MusicTokens;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class MusicQuizRoundType implements RoundType<MusicQuizSettings, MusicQuiz> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein kurzer Ausschnitt eines Lieds läuft an. Wer es erkennt, buzzert und nennt Titel oder Interpret. Je kürzer der Ausschnitt, desto mehr Punkte.",
          List.of(
              "Ein kurzer Ausschnitt eines Lieds läuft an.",
              "Wer es erkennt, buzzert und nennt Titel oder Interpret.",
              "Je kürzer der Ausschnitt war, desto mehr Punkte."),
          Lineup.EVERYONE,
          10);

  static final Duration UNAVAILABLE_NOTICE = Duration.ofSeconds(5);
  static final Duration FIRST_LEAD_IN = Duration.ofSeconds(10);
  static final Duration SONG_LEAD_IN = Duration.ofSeconds(5);
  static final Duration STAGE_LEAD_IN = Duration.ofSeconds(2);
  static final Duration AFTER_SNIPPET = Duration.ofSeconds(5);
  static final Duration TIME_TO_ANSWER = Duration.ofSeconds(20);
  static final Duration REVEAL = Duration.ofSeconds(12);
  static final String NO_PREVIEWS = "Gerade können keine Hörproben geladen werden.";
  private static final int MAX_ANSWER_LENGTH = 100;
  private static final String SNIPPET_PATH = "/music-snippets/";
  private static final String COVER_PATH = "/music-covers/";
  private static final String DEEZER_TRACK = "https://www.deezer.com/track/";

  private final SiteSettings siteSettings;
  private final MusicCatalog catalog;
  private final SongPreparation preparation;
  private final MusicSnippets snippets;
  private final MusicTokens tokens;

  MusicQuizRoundType(
      SiteSettings siteSettings,
      MusicCatalog catalog,
      SongPreparation preparation,
      MusicSnippets snippets,
      MusicTokens tokens) {
    this.siteSettings = siteSettings;
    this.catalog = catalog;
    this.preparation = preparation;
    this.snippets = snippets;
    this.tokens = tokens;
  }

  @Override
  public String id() {
    return "musicQuiz";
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
    return "Musikquiz";
  }

  @Override
  public boolean offered() {
    return siteSettings.musicQuizEnabled() && !catalog.packs().isEmpty();
  }

  @Override
  public String notOfferedReason() {
    return siteSettings.musicQuizEnabled()
        ? "Der Katalog hat keine Lieder."
        : "Im Admin-Bereich ausgeschaltet.";
  }

  @Override
  public MusicQuizSettings defaultSettings() {
    return new MusicQuizSettings(
        5, null, null, null, MusicQuizAnswers.TITLE, MusicQuizSound.EVERY_DEVICE);
  }

  @Override
  public Class<MusicQuizSettings> settingsType() {
    return MusicQuizSettings.class;
  }

  @Override
  public void checkSettings(MusicQuizSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    MusicPack pack =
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
        new MusicQuizChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new MusicQuizChoicePack(pack.id(), pack.name(), pack.selectableSongs() > 0))
                .toList()));
  }

  @Override
  public Class<MusicQuiz> stateType() {
    return MusicQuiz.class;
  }

  @Override
  public MusicQuiz start(MusicQuizSettings settings, RoundStart start) {
    if (!siteSettings.musicQuizEnabled()) {
      return unavailable(settings, start);
    }
    List<Song> songs = preparation.songsFor(settings);
    if (songs.isEmpty()) {
      return unavailable(settings, start);
    }
    songs.forEach(song -> catalog.markPlayed(song.id()));
    snippets.preload(
        songs.stream().map(song -> Objects.requireNonNull(song.deezerTrackId())).toList());
    return new Running(
        settings,
        start.seed(),
        start.teams(),
        songs.stream().map(MusicQuizRoundType::quizSongOf).toList(),
        0,
        new Loading(Stage.FIRST, 1, from(start.at(), FIRST_LEAD_IN), Guesses.NONE),
        List.of(),
        Map.of());
  }

  private static Unavailable unavailable(MusicQuizSettings settings, RoundStart start) {
    return new Unavailable(settings, start.seed(), from(start.at(), UNAVAILABLE_NOTICE));
  }

  private static QuizSong quizSongOf(Song song) {
    return new QuizSong(
        song.id(),
        Objects.requireNonNull(song.deezerTrackId()),
        song.title(),
        song.artist(),
        song.year(),
        song.acceptedTitles(),
        song.acceptedArtists(),
        song.confusions());
  }

  @Override
  public RoundStep<MusicQuiz> handle(MusicQuiz state, RoundEvent event) {
    return switch (state) {
      case Unavailable unavailable when event instanceof TimeUp ->
          RoundStep.withoutEffects(new Over(Map.of(), true));
      case Running running -> running(running, event);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private RoundStep<MusicQuiz> running(Running running, RoundEvent event) {
    SongPhase phase = running.phase();
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.BUZZ && phase instanceof Listening listening ->
          buzzed(running, listening, acted);
      case PlayerActed acted
          when acted.action() == RoundAction.ANSWER && phase instanceof Answering answering ->
          answered(running, answering, Objects.requireNonNull(acted.input().text()), acted.at());
      case PlayerActed acted
          when acted.action() == RoundAction.ACCEPT_ANSWER
              && phase instanceof Revealing revealing ->
          accepted(running, revealing, Objects.requireNonNull(acted.input().choice()));
      case TimeUp timeUp when phase instanceof Loading loading ->
          snippetStarted(running, loading, timeUp.at());
      case TimeUp timeUp when phase instanceof Listening listening ->
          listening.stage() < Stage.LAST
              ? RoundStep.withoutEffects(
                  running.in(
                      new Loading(
                          listening.stage() + 1,
                          listening.take() + 1,
                          from(timeUp.at(), STAGE_LEAD_IN),
                          listening.guesses())))
              : unsolved(running, listening.guesses(), timeUp.at(), List.of());
      case TimeUp timeUp when phase instanceof Answering answering ->
          wrong(running, answering, null, timeUp.at());
      case TimeUp timeUp when phase instanceof Revealing ->
          RoundStep.withoutEffects(
              running.isLastSong()
                  ? new Over(running.scores(), false, running.song())
                  : running.nextSong(
                      new Loading(Stage.FIRST, 1, from(timeUp.at(), SONG_LEAD_IN), Guesses.NONE)));
      case PlayerLeft left -> left(running.without(left.player()), left);
      default -> RoundStep.withoutEffects(running);
    };
  }

  private RoundStep<MusicQuiz> snippetStarted(Running running, Loading loading, Instant at) {
    var listening =
        new Listening(
            loading.stage(),
            loading.take(),
            from(at, Duration.ofSeconds(Stage.seconds(loading.stage())).plus(AFTER_SNIPPET)),
            loading.guesses());
    return new RoundStep<>(
        running.in(listening),
        List.of(
            new ForEveryone(
                new MusicSnippetStarted(
                    running.current() + 1,
                    loading.stage(),
                    snippetUrlOf(running, loading.stage(), loading.take())))));
  }

  private static RoundStep<MusicQuiz> buzzed(
      Running running, Listening listening, PlayerActed acted) {
    Team team = running.teamOf(acted.player()).orElseThrow();
    return new RoundStep<>(
        running.in(
            new Answering(
                listening.stage(),
                listening.take(),
                acted.player(),
                team,
                from(acted.at(), TIME_TO_ANSWER),
                listening.guesses())),
        List.of(new ForEveryone(new MusicBuzzed(acted.player().value()))));
  }

  private static RoundStep<MusicQuiz> answered(
      Running running, Answering answering, String text, Instant at) {
    if (!SongAnswerMatcher.matches(text, running.song(), running.settings().answers())) {
      return wrong(running, answering, text, at);
    }
    int points = Stage.points(answering.stage());
    return new RoundStep<>(
        running
            .scoring(answering.team(), points)
            .in(
                new Revealing(
                    from(at, REVEAL),
                    answering.guesses(),
                    new Winner(answering.player(), answering.team(), points),
                    null)),
        List.of(
            new ForEveryone(
                new MusicSolved(answering.player().value(), answering.team(), points))));
  }

  private static RoundStep<MusicQuiz> wrong(
      Running running, Answering answering, @Nullable String text, Instant at) {
    Guesses guesses =
        answering
            .guesses()
            .wrong(new WrongAnswer(answering.player(), answering.team(), text, answering.stage()));
    List<RoundEffect> effects =
        List.of(
            new ForEveryone(
                new MusicWrongAnswer(answering.player().value(), answering.team(), text)));
    if (!running.anybodyFree(guesses)) {
      return unsolved(running, guesses, at, effects);
    }
    return new RoundStep<>(
        running.in(
            new Loading(
                Stage.after(answering.stage()),
                answering.take() + 1,
                from(at, STAGE_LEAD_IN),
                guesses)),
        effects);
  }

  private static RoundStep<MusicQuiz> unsolved(
      Running running, Guesses guesses, Instant at, List<RoundEffect> effectsBefore) {
    return new RoundStep<>(
        running.in(new Revealing(from(at, REVEAL), guesses, null, null)),
        Stream.concat(effectsBefore.stream(), Stream.of(new ForEveryone(new MusicUnsolved())))
            .toList());
  }

  private static RoundStep<MusicQuiz> accepted(Running running, Revealing revealing, int choice) {
    WrongAnswer answer = revealing.guesses().wrongAnswers().get(choice);
    int points = Stage.points(answer.stage());
    return new RoundStep<>(
        running
            .scoring(answer.team(), points)
            .in(
                new Revealing(
                    revealing.timeLimit(),
                    revealing.guesses(),
                    new Winner(answer.player(), answer.team(), points),
                    choice)),
        List.of(
            new ForEveryone(
                new MusicAnswerAccepted(answer.player().value(), answer.team(), points))));
  }

  private static RoundStep<MusicQuiz> left(Running running, PlayerLeft left) {
    return switch (running.phase()) {
      case Answering answering when answering.player().equals(left.player()) ->
          wrong(running, answering, null, left.at());
      case Loading loading when !running.anybodyFree(loading.guesses()) ->
          unsolved(running, loading.guesses(), left.at(), List.of());
      case Listening listening when !running.anybodyFree(listening.guesses()) ->
          unsolved(running, listening.guesses(), left.at(), List.of());
      default -> RoundStep.withoutEffects(running);
    };
  }

  @Override
  public boolean allows(MusicQuiz state, Nickname player, RoundAction action) {
    if (!(state instanceof Running running)) {
      return false;
    }
    return switch (action) {
      case BUZZ ->
          running.phase() instanceof Listening listening
              && running.takesPart(player)
              && !listening.guesses().lockedOut().contains(player);
      case ANSWER ->
          running.phase() instanceof Answering answering && answering.player().equals(player);
      case ACCEPT_ANSWER ->
          running.phase() instanceof Revealing revealing
              && revealing.winner() == null
              && revealing.accepted() == null
              && revealing.guesses().wrongAnswers().stream()
                  .anyMatch(wrong -> wrong.text() != null);
      case SUGGEST, DRAW -> false;
    };
  }

  @Override
  public void checkInput(MusicQuiz state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER && input.requireText().length() > MAX_ANSWER_LENGTH) {
      throw new RejectionException("Die Antwort ist zu lang.");
    }
    if (action == RoundAction.ACCEPT_ANSWER) {
      Integer choice = input.choice();
      List<WrongAnswer> wrongAnswers =
          state instanceof Running running && running.phase() instanceof Revealing revealing
              ? revealing.guesses().wrongAnswers()
              : List.of();
      if (choice == null
          || choice < 0
          || choice >= wrongAnswers.size()
          || wrongAnswers.get(choice).text() == null) {
        throw new RejectionException("Diese Antwort gibt es nicht.");
      }
    }
  }

  @Override
  public MusicQuizView viewFor(MusicQuiz state, Viewer viewer) {
    return switch (state) {
      case Unavailable unavailable ->
          withoutSong(
              MusicQuizPhase.UNAVAILABLE,
              unavailable.settings(),
              unavailable.seed(),
              Map.of(),
              NO_PREVIEWS);
      case Over over ->
          over.withoutSongs()
              ? withoutSong(MusicQuizPhase.UNAVAILABLE, null, 0, over.points(), NO_PREVIEWS)
              : withoutSong(MusicQuizPhase.OVER, null, 0, over.points(), null);
      case Running running -> viewOf(running);
    };
  }

  private static MusicQuizView withoutSong(
      MusicQuizPhase phase,
      @Nullable MusicQuizSettings settings,
      long seed,
      Map<Team, Integer> points,
      @Nullable String notice) {
    return new MusicQuizView(
        phase,
        Long.toHexString(seed),
        0,
        0,
        0,
        0,
        false,
        null,
        0,
        null,
        null,
        List.of(),
        List.of(),
        points,
        settings == null ? MusicQuizAnswers.TITLE : settings.answers(),
        settings == null ? MusicQuizSound.EVERY_DEVICE : settings.sound(),
        notice,
        null);
  }

  private MusicQuizView viewOf(Running running) {
    return switch (running.phase()) {
      case Loading loading ->
          viewOf(
              running,
              MusicQuizPhase.LOADING,
              loading.stage(),
              running.current() == 0 && loading.take() == 1,
              snippetUrlOf(running, loading.stage(), loading.take()),
              null,
              loading.guesses(),
              null);
      case Listening listening ->
          viewOf(
              running,
              MusicQuizPhase.PLAYING,
              listening.stage(),
              false,
              snippetUrlOf(running, listening.stage(), listening.take()),
              null,
              listening.guesses(),
              null);
      case Answering answering ->
          viewOf(
              running,
              MusicQuizPhase.ANSWERING,
              answering.stage(),
              false,
              null,
              answering,
              answering.guesses(),
              null);
      case Revealing revealing ->
          viewOf(
              running,
              MusicQuizPhase.REVEALING,
              0,
              false,
              null,
              null,
              revealing.guesses(),
              revealOf(running, revealing));
    };
  }

  private static MusicQuizView viewOf(
      Running running,
      MusicQuizPhase phase,
      int stage,
      boolean firstSong,
      @Nullable String snippetUrl,
      @Nullable Answering answering,
      Guesses guesses,
      @Nullable MusicQuizReveal reveal) {
    return new MusicQuizView(
        phase,
        Long.toHexString(running.seed()),
        running.current() + 1,
        running.songs().size(),
        stage,
        stage == 0 ? 0 : Stage.points(stage),
        firstSong,
        snippetUrl,
        snippetUrl == null ? 0 : Stage.seconds(stage),
        answering == null ? null : answering.player().value(),
        answering == null ? null : answering.team(),
        guesses.lockedOut().stream().map(Nickname::value).toList(),
        guesses.wrongAnswers().stream()
            .map(wrong ->
                new MusicQuizWrongAnswer(
                    wrong.player().value(),
                    wrong.team(),
                    wrong.text(),
                    wrong.stage(),
                    Stage.points(wrong.stage())))
            .toList(),
        running.scores(),
        running.settings().answers(),
        running.settings().sound(),
        null,
        reveal);
  }

  private MusicQuizReveal revealOf(Running running, Revealing revealing) {
    QuizSong song = running.song();
    Winner winner = revealing.winner();
    long salt = saltOf(running, 0);
    return new MusicQuizReveal(
        song.title(),
        song.artist(),
        song.year(),
        COVER_PATH + tokens.tokenFor(new MusicMedia(song.trackId(), MusicMedia.COVER, salt)),
        SNIPPET_PATH
            + tokens.tokenFor(new MusicMedia(song.trackId(), Stage.WHOLE_PREVIEW_SECONDS, salt)),
        DEEZER_TRACK + song.trackId(),
        song.confusions(),
        winner == null ? null : winner.player().value(),
        winner == null ? null : winner.team(),
        winner == null ? 0 : winner.points(),
        revealing.accepted());
  }

  private String snippetUrlOf(Running running, int stage, int take) {
    return SNIPPET_PATH
        + tokens.tokenFor(
            new MusicMedia(running.song().trackId(), Stage.seconds(stage), saltOf(running, take)));
  }

  // Differs for every round, song and snippet, so that no address repeats one seen before.
  private static long saltOf(Running running, int take) {
    return running.seed() + (running.current() * 1_000L + take) * 0x9E3779B97F4A7C15L;
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(MusicQuiz state, Nickname bot, BotLevel level) {
    return MusicQuizBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<TimeLimit> timeLimit(MusicQuiz state) {
    return switch (state) {
      case Unavailable unavailable -> Optional.of(unavailable.timeLimit());
      case Over over -> Optional.empty();
      case Running running ->
          Optional.of(
              switch (running.phase()) {
                case Loading loading -> loading.timeLimit();
                case Listening listening -> listening.timeLimit();
                case Answering answering -> answering.timeLimit();
                case Revealing revealing -> revealing.timeLimit();
              });
    };
  }

  @Override
  public Optional<Instant> resultEndsAt(MusicQuiz state) {
    return state instanceof Running running && running.phase() instanceof Revealing revealing
        ? Optional.of(revealing.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(MusicQuiz state, Nickname player) {
    return switch (state) {
      case Unavailable unavailable -> List.of();
      case Running running -> List.of(entryOf(running.song()));
      case Over over -> over.last() == null ? List.of() : List.of(entryOf(over.last()));
    };
  }

  private static CatalogEntry entryOf(QuizSong song) {
    return new CatalogEntry(song.id(), song.title() + " von " + song.artist() + ", " + song.year());
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(MusicQuiz state) {
    return state instanceof Over over ? Optional.of(over.points()) : Optional.empty();
  }

  private static TimeLimit from(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }
}
