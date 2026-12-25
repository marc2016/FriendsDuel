package de.friendsduel.round.picturewhispers;

import de.friendsduel.drawing.Sheet;
import de.friendsduel.drawing.StrokePiece;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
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
import de.friendsduel.round.picturewhispers.PictureWhispersChoices.PictureWhispersChoicePack;
import de.friendsduel.round.picturewhispers.WhisperPhase.Choosing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Over;
import de.friendsduel.round.picturewhispers.WhisperPhase.Passing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Result;
import de.friendsduel.round.picturewhispers.WhisperPhase.Showing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Voting;
import de.friendsduel.round.picturewhispers.WhisperStep.Drawing;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import de.friendsduel.whisper.WhisperCatalog;
import de.friendsduel.whisper.WhisperPack;
import de.friendsduel.whisper.WhisperSentence;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
class PictureWhispersRoundType implements RoundType<PictureWhispersSettings, PictureWhispers> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Satz geht reihum, mal gezeichnet, mal beschrieben, und jeder sieht nur den letzten Schritt. Die lustigsten Schritte bringen Punkte. Geht ab 4 Spielern.",
          List.of(
              "Such dir einen von drei Sätzen aus und gib ihn weiter.",
              "Zeichne, was du liest, oder beschreib, was du siehst.",
              "Am Ende seht ihr alle Ketten und wählt das Lustigste."),
          Lineup.EVERYONE,
          8);

  private static final int FEWEST_PLAYERS = 4;
  private static final int SENTENCES_TO_CHOOSE = 3;
  private static final Duration TIME_TO_CHOOSE = Duration.ofSeconds(20);
  private static final Set<RoundAction> WORK =
      Set.of(RoundAction.DRAW, RoundAction.SUGGEST, RoundAction.ANSWER);
  private static final String UNDO = "undo";
  private static final String DONE = "done";
  private static final int LONGEST_DESCRIPTION = 80;

  private final WhisperCatalog catalog;

  PictureWhispersRoundType(WhisperCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "pictureWhispers";
  }

  @Override
  public String name() {
    return "Stille Post";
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
  public String notOfferedReason() {
    return "Im Katalog ist kein Startsatz eingeschaltet.";
  }

  @Override
  public PictureWhispersSettings defaultSettings() {
    return new PictureWhispersSettings(null, null, 60, 30, 1);
  }

  @Override
  public Class<PictureWhispersSettings> settingsType() {
    return PictureWhispersSettings.class;
  }

  @Override
  public void checkSettings(PictureWhispersSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    WhisperPack pack =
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
        new PictureWhispersChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new PictureWhispersChoicePack(
                        pack.id(), pack.name(), pack.selectableSentences() > 0))
                .toList()));
  }

  @Override
  public Class<PictureWhispers> stateType() {
    return PictureWhispers.class;
  }

  @Override
  public PictureWhispers start(PictureWhispersSettings settings, RoundStart start) {
    List<Nickname> circle = PlayerCircle.of(start.teams(), start.seed());
    return new PictureWhispers(
        settings,
        start.teams(),
        circle,
        List.of(),
        List.of(),
        List.of(),
        firstPhase(settings, circle, start.at()));
  }

  private WhisperPhase firstPhase(
      PictureWhispersSettings settings, List<Nickname> circle, Instant at) {
    if (circle.size() < FEWEST_PLAYERS) {
      return new Over();
    }
    List<WhisperSentence> sentences =
        catalog.pick(Optional.ofNullable(settings.pack()), circle.size() * SENTENCES_TO_CHOOSE);
    if (sentences.isEmpty()) {
      return new Over();
    }
    sentences.forEach(sentence -> catalog.markOffered(sentence.id()));
    List<WhisperOffer> offers = new ArrayList<>();
    for (int place = 0; place < circle.size(); place++) {
      List<WhisperSentence> offered = new ArrayList<>();
      for (int index = place; index < sentences.size(); index += circle.size()) {
        offered.add(sentences.get(index));
      }
      if (offered.isEmpty()) {
        offered.add(sentences.get(place % sentences.size()));
      }
      offers.add(
          new WhisperOffer(
              circle.get(place),
              offered.stream().map(WhisperSentence::sentence).toList(),
              null,
              offered.stream().map(WhisperSentence::id).toList()));
    }
    return new Choosing(new TimeLimit(at, at.plus(TIME_TO_CHOOSE)), offers);
  }

  @Override
  public RoundStep<PictureWhispers> handle(PictureWhispers state, RoundEvent event) {
    return switch (event) {
      case TimeUp timeUp -> phaseAfter(state, timeUp.at());
      case PlayerActed acted -> acted(state, acted);
      case PlayerLeft left -> settled(state.without(left.player()), left.at());
      case WakeUp wakeUp -> phaseAfter(state, wakeUp.at());
    };
  }

  private static RoundStep<PictureWhispers> acted(PictureWhispers state, PlayerActed acted) {
    return switch (state.phase()) {
      case Choosing choosing ->
          settled(
              state.in(choosing.withChoice(acted.player(), acted.input().choice())), acted.at());
      case Passing passing -> worked(state, passing, acted);
      case Showing showing -> RoundStep.withoutEffects(state);
      case Voting voting ->
          settled(
              state.with(new WhisperVote(voting.chain(), acted.player(), acted.input().choice())),
              acted.at());
      case Result result -> RoundStep.withoutEffects(state);
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<PictureWhispers> worked(
      PictureWhispers state, Passing passing, PlayerActed acted) {
    Optional<WhisperTask> open = passing.openTaskFor(acted.player(), acted.action(), acted.input());
    if (open.isEmpty()) {
      return RoundStep.light(state, List.of());
    }
    WhisperTask task = open.get();
    String text = Objects.requireNonNullElse(acted.input().text(), "");
    return switch (task.draft()) {
      case Drawing drawing when text.equals(DONE) -> finished(state, passing, task, acted.at());
      case Drawing drawing when text.equals(UNDO) ->
          kept(state, passing, task.withDraft(drawing.withoutLastStroke()));
      case Drawing drawing ->
          kept(state, passing, task.withDraft(drawing.with(StrokePiece.read(text))));
      case Text before -> {
        WhisperTask typed = task.withDraft(new Text(before.player(), text));
        yield acted.action() == RoundAction.ANSWER
            ? finished(state, passing, typed, acted.at())
            : kept(state, passing, typed);
      }
    };
  }

  private static RoundStep<PictureWhispers> kept(
      PictureWhispers state, Passing passing, WhisperTask changed) {
    return RoundStep.light(state.in(passing.withTaskOfChain(changed)), List.of());
  }

  private static RoundStep<PictureWhispers> finished(
      PictureWhispers state, Passing passing, WhisperTask task, Instant at) {
    return settled(state.in(passing.withTaskOfChain(task.finished())), at);
  }

  private static RoundStep<PictureWhispers> settled(PictureWhispers state, Instant at) {
    return state.awaitsNobody() ? phaseAfter(state, at) : RoundStep.withoutEffects(state);
  }

  private static RoundStep<PictureWhispers> phaseAfter(PictureWhispers state, Instant at) {
    return switch (state.phase()) {
      case Choosing choosing ->
          inPass(state.with(choosing.offers().stream().map(WhisperOffer::chain).toList()), 1, at);
      case Passing passing -> inPass(state.withStepsOf(passing), passing.number() + 1, at);
      case Showing showing -> WhisperShow.next(state, showing, at);
      case Voting voting -> WhisperShow.result(state, voting.chain(), at);
      case Result result -> WhisperShow.chain(state, result.chain() + 1, at);
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<PictureWhispers> inPass(PictureWhispers state, int number, Instant at) {
    if (number > state.passCount()) {
      return WhisperShow.chain(state, 0, at);
    }
    List<WhisperTask> tasks = state.tasksOfPass(number);
    int seconds =
        tasks.stream()
            .mapToInt(task ->
                switch (task.draft()) {
                  case Drawing drawing -> state.settings().secondsToDraw();
                  case Text text -> state.settings().secondsToDescribe();
                })
            .max()
            .orElse(0);
    return RoundStep.withoutEffects(
        state.in(new Passing(number, new TimeLimit(at, at.plusSeconds(seconds)), tasks)));
  }

  @Override
  public boolean allows(PictureWhispers state, Nickname player, RoundAction action) {
    return switch (state.phase()) {
      case Choosing choosing ->
          action == RoundAction.SUGGEST && state.mayChooseIn(choosing, player);
      case Passing passing -> WORK.contains(action) && passing.taskOf(player).isPresent();
      case Showing showing -> false;
      case Voting voting ->
          action == RoundAction.SUGGEST && state.mayVoteIn(voting.chain(), player);
      case Result result -> false;
      case Over over -> false;
    };
  }

  @Override
  public void checkInput(
      PictureWhispers state, Nickname player, RoundAction action, RoundInput input) {
    switch (state.phase()) {
      case Choosing choosing -> {
        Integer number = input.choice();
        if (number == null
            || number < 1
            || number > choosing.offerOf(player).orElseThrow().sentences().size()) {
          throw new RejectionException("Diesen Satz gibt es nicht.");
        }
      }
      case Passing passing ->
          passing
              .openTaskFor(player, action, input)
              .ifPresent(task -> checkWork(task, action, input));
      case Showing showing -> {}
      case Voting voting -> state.chains().get(voting.chain()).checkVote(player, input.choice());
      case Result result -> {}
      case Over over -> {}
    }
  }

  private static void checkWork(WhisperTask task, RoundAction action, RoundInput input) {
    String text = Objects.requireNonNullElse(input.text(), "");
    switch (task.draft()) {
      case Drawing drawing -> checkDrawing(drawing.sheet(), text);
      case Text describing -> {
        if (action == RoundAction.ANSWER && text.isEmpty()) {
          throw new RejectionException("Beschreib erst das Bild.");
        }
        if (text.length() > LONGEST_DESCRIPTION) {
          throw new RejectionException("Die Beschreibung ist zu lang.");
        }
      }
    }
  }

  private static void checkDrawing(Sheet sheet, String text) {
    if (text.equals(DONE)) {
      if (sheet.strokes().isEmpty()) {
        throw new RejectionException("Zeichne erst etwas.");
      }
    } else if (!text.equals(UNDO)) {
      sheet.requireRoomFor(StrokePiece.read(text));
    }
  }

  @Override
  public Record viewFor(PictureWhispers state, Viewer viewer) {
    return PictureWhispersView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(PictureWhispers state) {
    return switch (state.phase()) {
      case Choosing choosing -> Optional.of(choosing.timeLimit());
      case Passing passing -> Optional.of(passing.timeLimit());
      case Showing showing -> Optional.empty();
      case Voting voting -> Optional.of(voting.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(PictureWhispers state) {
    return state.phase() instanceof Showing showing
        ? Optional.of(showing.nextAt())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(PictureWhispers state) {
    return state.phase() instanceof Result result
        ? Optional.of(result.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(PictureWhispers state, Nickname player) {
    return switch (state.phase()) {
      case Choosing choosing ->
          choosing.offerOf(player).stream().flatMap(offer -> offer.entries().stream()).toList();
      case Passing passing ->
          passing.taskOf(player).map(task -> startOf(state, task.chain())).orElse(List.of());
      case Showing showing -> startOf(state, showing.chain());
      case Voting voting -> startOf(state, voting.chain());
      case Result result -> startOf(state, result.chain());
      case Over over -> startOf(state, state.chains().size() - 1);
    };
  }

  private static List<CatalogEntry> startOf(PictureWhispers state, int chain) {
    return chain >= 0 && chain < state.chains().size()
        ? state.chains().get(chain).start()
        : List.of();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(PictureWhispers state) {
    return state.phase() instanceof Over
        ? Optional.of(WhisperScoring.pointsOf(state))
        : Optional.empty();
  }
}
