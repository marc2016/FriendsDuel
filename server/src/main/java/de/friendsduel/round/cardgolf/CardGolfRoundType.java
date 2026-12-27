package de.friendsduel.round.cardgolf;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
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
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfHoled;
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfScored;
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfStruck;
import de.friendsduel.round.cardgolf.CardGolfPhase.Over;
import de.friendsduel.round.cardgolf.CardGolfPhase.Playing;
import de.friendsduel.round.cardgolf.CardGolfPhase.Scoring;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
class CardGolfRoundType implements RoundType<CardGolfSettings, CardGolf> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Golf auf Feldern: Jede Karte ist ein Schlag. Fünf Karten müssen reichen, bis alle weg sind, und das Team mit weniger Schlägen gewinnt das Loch.",
          List.of(
              "Karte wählen, Feld antippen: Die Zahl sagt, wie weit der Ball fliegt.",
              "Rough kostet 1 Feld, Bunker die halbe Weite, vom Grün geht es auch kürzer.",
              "Neue Karten gibt es erst, wenn alle fünf gespielt sind."),
          Lineup.EVERYONE,
          7);

  static final Duration RESULT = Duration.ofSeconds(8);

  @Override
  public String id() {
    return "cardGolf";
  }

  @Override
  public String name() {
    return "Kartengolf";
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
  public CardGolfSettings defaultSettings() {
    return new CardGolfSettings(5, 75, 10);
  }

  @Override
  public Class<CardGolfSettings> settingsType() {
    return CardGolfSettings.class;
  }

  @Override
  public Class<CardGolf> stateType() {
    return CardGolf.class;
  }

  @Override
  public CardGolf start(CardGolfSettings settings, RoundStart start) {
    List<Course> courses = Courses.pick(settings.holes(), start.seed());
    List<Golfer> golfers =
        Arrays.stream(Team.values())
            .flatMap(team -> start.teams().getOrDefault(team, List.of()).stream())
            .map(player ->
                new Golfer(
                    player,
                    courses.getFirst().tee(),
                    0,
                    Hand.dealt(start.seed(), player.value(), 1),
                    Golfer.State.PLAYING,
                    start.at()))
            .toList();
    return new CardGolf(
        settings,
        start.seed(),
        start.teams(),
        courses,
        0,
        playingFrom(start.at(), settings),
        golfers,
        Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  private static Playing playingFrom(Instant at, CardGolfSettings settings) {
    return new Playing(new TimeLimit(at, at.plusSeconds(settings.secondsPerHole())));
  }

  @Override
  public RoundStep<CardGolf> handle(CardGolf state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Playing -> struck(state, acted);
      case TimeUp timeUp when state.phase() instanceof Playing ->
          scored(
              state.eachGolfer(golfer -> golfer.pickedUpUnlessDone(state.course())),
              timeUp.at(),
              List.of());
      case TimeUp timeUp when state.phase() instanceof Scoring ->
          RoundStep.withoutEffects(
              state.isLastHole()
                  ? state.in(new Over())
                  : state.nextHole(playingFrom(timeUp.at(), state.settings()), timeUp.at()));
      case PlayerLeft left when state.phase() instanceof Playing ->
          scoredOnceDone(state.without(left.player()), left.at(), List.of());
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<CardGolf> struck(CardGolf state, PlayerActed acted) {
    Golfer before = state.golfer(acted.player()).orElseThrow();
    Stroke stroke = strokeIn(state, before, acted.input());
    CardGolf next = state.struck(before, stroke, acted.at());
    Golfer after = next.golfer(acted.player()).orElseThrow();
    String player = acted.player().value();
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(
        new ForEveryone(
            new GolfStruck(
                player,
                before.hand().cards().get(stroke.place()),
                state.course().groundAt(stroke.to()) == Ground.BUNKER)));
    if (after.state() == Golfer.State.HOLED) {
      effects.add(new ForEveryone(new GolfHoled(player, after.strokes())));
    }
    return scoredOnceDone(next, acted.at(), effects);
  }

  private static RoundStep<CardGolf> scoredOnceDone(
      CardGolf state, Instant at, List<RoundEffect> effects) {
    return state.everyoneIsDone() ? scored(state, at, effects) : new RoundStep<>(state, effects);
  }

  private static RoundStep<CardGolf> scored(CardGolf state, Instant at, List<RoundEffect> effects) {
    HoleResult result = HoleResult.of(state.golfersByTeam(), state.settings().points());
    List<RoundEffect> all = new ArrayList<>(effects);
    all.add(new ForEveryone(new GolfScored(result.winners())));
    return new RoundStep<>(
        state.scoring(result.points()).in(new Scoring(new TimeLimit(at, at.plus(RESULT)), result)),
        all);
  }

  @Override
  public boolean allows(CardGolf state, Nickname player, RoundAction action) {
    return action == RoundAction.ANSWER && state.isPlaying(player);
  }

  @Override
  public void checkInput(CardGolf state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.ANSWER) {
      strokeIn(state, state.golfer(player).orElseThrow(), input);
    }
  }

  private static Stroke strokeIn(CardGolf state, Golfer golfer, RoundInput input) {
    Stroke stroke =
        Stroke.in(input)
            .filter(played -> golfer.hand().holds(played.place()))
            .orElseThrow(() -> new RejectionException("Bitte wähle eine deiner Karten."));
    int card = golfer.hand().cards().get(stroke.place());
    if (!state.course().reachable(golfer.ball(), card).contains(stroke.to())) {
      throw new RejectionException("So weit kommt der Ball mit dieser Karte nicht.");
    }
    return stroke;
  }

  @Override
  public CardGolfView viewFor(CardGolf state, Viewer viewer) {
    return CardGolfView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(CardGolf state) {
    return switch (state.phase()) {
      case Playing playing -> Optional.of(playing.timeLimit());
      case Scoring scoring -> Optional.of(scoring.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(CardGolf state, Nickname bot, BotLevel level) {
    return CardGolfBot.moveOf(state, bot, level);
  }

  /** A new hole wants to be looked at before the time runs. */
  @Override
  public Optional<Instant> questionStartsAt(CardGolf state) {
    return state.phase() instanceof Playing playing
        ? Optional.of(playing.timeLimit().start())
        : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(CardGolf state) {
    return state.phase() instanceof Scoring scoring
        ? Optional.of(scoring.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(CardGolf state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }
}
