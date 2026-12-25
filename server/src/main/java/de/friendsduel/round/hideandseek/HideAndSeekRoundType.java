package de.friendsduel.round.hideandseek;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEffect.ForTeam;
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
import de.friendsduel.round.hideandseek.HideAndSeekEffect.Giggled;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.HiddenWalks;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.HiderCaught;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.LitWalks;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.NobodyCaught;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Hiding;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Over;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Reveal;
import de.friendsduel.round.hideandseek.HideAndSeekPhase.Seeking;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * One team hides in a large world, ducked behind something or dressed up as a barrel, crates, a
 * bush or hay. The other team seeks it in the dark with torches. Then they swap.
 */
@Component
class HideAndSeekRoundType implements RoundType<HideAndSeekSettings, HideAndSeek> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Team versteckt sich in einer großen Welt oder verkleidet sich als Fass, Kisten,"
              + " Busch oder Heuballen. Das andere sucht im Dunkeln mit Taschenlampen. Danach wird"
              + " getauscht.",
          List.of(
              "Versteck dich oder verkleide dich als Gegenstand.",
              "Sucher: Merk dir, was wo steht. Was ist neu?",
              "Leuchte darauf und drück „Erwischt!“. Daneben heißt: 3 Sekunden Licht aus."),
          Lineup.TEAM_VS_TEAM,
          5);

  private static final int FIGURES_IN_A_ROW = 6;

  @Override
  public String id() {
    return "hideAndSeek";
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
    return "Versteckspiel";
  }

  @Override
  public HideAndSeekSettings defaultSettings() {
    return new HideAndSeekSettings(30, 90, 10);
  }

  @Override
  public Class<HideAndSeekSettings> settingsType() {
    return HideAndSeekSettings.class;
  }

  @Override
  public Class<HideAndSeek> stateType() {
    return HideAndSeek.class;
  }

  @Override
  public HideAndSeek start(HideAndSeekSettings settings, RoundStart start) {
    int players = start.teams().values().stream().mapToInt(List::size).sum();
    return halfFrom(
        new HideAndSeek(
            settings,
            start.teams(),
            start.seed(),
            0,
            start.seed() % 2 == 0 ? Team.BLUE : Team.RED,
            HideAndSeekRules.edgeFor(players),
            List.of(),
            List.of(),
            0,
            new Over(),
            List.of(),
            Set.of(),
            List.of()),
        start.at());
  }

  /** The next half with swapped teams; without anyone to hide or to seek the round is over. */
  private static HideAndSeek halfFrom(HideAndSeek before, Instant at) {
    int half = before.half() + 1;
    Team hiders = before.seekers();
    List<Nickname> hiding = before.playersOf(hiders);
    List<Nickname> seeking = before.playersOf(before.hiders());
    if (half > HideAndSeekRules.HALVES || hiding.isEmpty() || seeking.isEmpty()) {
      return before.in(new Over());
    }
    List<Figure> figures = new ArrayList<>();
    for (int index = 0; index < hiding.size(); index++) {
      figures.add(Figure.at(startPlace(index), hiding.get(index), false, at));
    }
    for (int index = 0; index < seeking.size(); index++) {
      figures.add(Figure.at(startPlace(index), seeking.get(index), true, at));
    }
    return new HideAndSeek(
        before.settings(),
        before.teams(),
        before.seed(),
        half,
        hiders,
        before.edge(),
        List.copyOf(figures),
        ThingPlaces.in(before.world(), before.seed() * 31 + half),
        0,
        new Hiding(limitFrom(at, Duration.ofSeconds(before.settings().hideSeconds()))),
        List.of(),
        before.removed(),
        before.results());
  }

  private static Walker startPlace(int index) {
    WorldPlace start = World.MAP.start();
    return new Walker(
        start.x() + (index % FIGURES_IN_A_ROW) * 30.0 - 75,
        start.y() + (index / FIGURES_IN_A_ROW) * 24.0);
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<HideAndSeek> handle(HideAndSeek state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case WakeUp wakeUp ->
          switch (state.phase()) {
            case Hiding hiding -> ticked(state.ticked());
            case Seeking seeking -> ticked(state.ticked());
            case Reveal reveal ->
                RoundStep.withoutEffects(
                    state.in(new Reveal(reveal.timeLimit(), reveal.shown() + 1)));
            case Over over -> RoundStep.withoutEffects(state);
          };
      case TimeUp timeUp ->
          RoundStep.withoutEffects(
              switch (state.phase()) {
                case Hiding hiding ->
                    state.seekingFrom(
                        new Seeking(
                            limitFrom(
                                timeUp.at(), Duration.ofSeconds(state.settings().seekSeconds()))));
                case Seeking seeking -> revealed(state, timeUp.at());
                case Reveal reveal -> halfFrom(state, timeUp.at());
                case Over over -> state;
              });
      case PlayerLeft left -> RoundStep.withoutEffects(left(state, left));
    };
  }

  private static RoundStep<HideAndSeek> acted(HideAndSeek state, PlayerActed acted) {
    boolean seeking = state.phase() instanceof Seeking;
    Optional<Figure> actor =
        state
            .figureOf(acted.player())
            .filter(
                figure -> figure.seeks() ? seeking : seeking || state.phase() instanceof Hiding);
    if (actor.isEmpty()) {
      return RoundStep.light(state, List.of());
    }
    Figure figure = actor.get();
    return switch (Command.of(acted.input().text())) {
      case Command.Walk walk ->
          RoundStep.light(
              walk.half() == state.half() && walk.step() > figure.step()
                  ? state.withFigure(
                      acted.player(),
                      each ->
                          each.walked(
                              walk.step(),
                              walk.x(),
                              walk.y(),
                              state.tick(),
                              acted.at(),
                              state.world()))
                  : state,
              List.of());
      case Command.Dress dress ->
          figure.hides()
              ? RoundStep.withoutEffects(
                  state.withFigure(acted.player(), each -> each.dressedAs(dress.costume())))
              : RoundStep.light(state, List.of());
      case Command.Catch caught ->
          figure.hasLight(state.tick())
              ? caught(state, figure, acted.at())
              : RoundStep.light(state, List.of());
    };
  }

  private static RoundStep<HideAndSeek> caught(HideAndSeek state, Figure seeker, Instant at) {
    Optional<Figure> hider =
        state.hidden().stream()
            .filter(each ->
                each.hides()
                    && distance(seeker, each) <= HideAndSeekRules.CATCH_REACH
                    && Torch.lights(seeker, state.tick(), each.walker().x(), each.walker().y()))
            .min(Comparator.comparingDouble(each -> distance(seeker, each)));
    if (hider.isEmpty()) {
      return new RoundStep<>(
          state.withFigure(
              seeker.player(),
              each -> each.withoutLightUntil(state.tick() + HideAndSeekRules.DARK_TICKS)),
          List.of(new ForEveryone(new NobodyCaught(seeker.player().value()))));
    }
    Figure found = hider.get();
    HideAndSeek after = state.withFigure(found.player(), Figure::caught);
    return new RoundStep<>(
        after.isDecided() ? revealed(after, at) : after,
        List.of(
            new ForEveryone(
                new HiderCaught(
                    found.player().value(), seeker.player().value(), found.costume()))));
  }

  private static double distance(Figure one, Figure other) {
    return Math.hypot(one.walker().x() - other.walker().x(), one.walker().y() - other.walker().y());
  }

  private static RoundStep<HideAndSeek> ticked(HideAndSeek state) {
    HideAndSeek after = state;
    long time = state.now().toEpochMilli();
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(new ForTeam(state.hiders(), new HiddenWalks(time, Sight.hiddenFigures(state))));
    if (state.phase() instanceof Seeking) {
      effects.add(
          new ForEveryone(
              new LitWalks(
                  time,
                  Sight.publicFigures(state),
                  Sight.publicThings(state),
                  Sight.rustles(state))));
      List<WorldPlace> giggles = Sight.giggles(state);
      if (!giggles.isEmpty()) {
        effects.add(new ForEveryone(new Giggled(giggles)));
        after = state.withGiggles(giggles);
      }
    }
    // The button of a seeker follows the view, so a torch that goes on again needs a new one.
    boolean torchGoesOn =
        state.seeking().stream()
            .anyMatch(seeker -> seeker.darkUntil() > 0 && seeker.darkUntil() == state.tick());
    return torchGoesOn ? new RoundStep<>(after, effects) : RoundStep.light(after, effects);
  }

  private static HideAndSeek left(HideAndSeek state, PlayerLeft left) {
    HideAndSeek without = state.without(left.player());
    boolean running = state.phase() instanceof Hiding || state.phase() instanceof Seeking;
    return running && without.isDecided() ? revealed(without, left.at()) : without;
  }

  private static HideAndSeek revealed(HideAndSeek state, Instant at) {
    int hidden = state.hidden().size();
    Duration duration =
        HideAndSeekRules.REVEAL_START.plus(
            HideAndSeekRules.revealEach(hidden).multipliedBy(hidden));
    return state.revealing(
        new Reveal(limitFrom(at, duration), 0),
        HalfResult.of(state.seekers(), state.found(), hidden, state.settings().points()));
  }

  /**
   * Every player of the round may always send something, because a step can still be on its way
   * when the half ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(HideAndSeek state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.takesPart(player);
  }

  @Override
  public void checkInput(HideAndSeek state, Nickname player, RoundAction action, RoundInput input) {
    Command.of(input.text());
  }

  @Override
  public HideAndSeekView viewFor(HideAndSeek state, Viewer viewer) {
    return HideAndSeekView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(HideAndSeek state) {
    return switch (state.phase()) {
      case Hiding hiding -> Optional.of(hiding.timeLimit());
      case Seeking seeking -> Optional.of(seeking.timeLimit());
      case Reveal reveal -> Optional.of(reveal.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(HideAndSeek state) {
    return switch (state.phase()) {
      case Hiding hiding -> nextTick(state, hiding.timeLimit());
      case Seeking seeking -> nextTick(state, seeking.timeLimit());
      case Reveal reveal ->
          reveal.shown() + 1 < state.hidden().size()
              ? Optional.of(
                  reveal
                      .timeLimit()
                      .start()
                      .plus(
                          HideAndSeekRules.revealEach(state.hidden().size())
                              .multipliedBy(reveal.shown() + 1L)))
              : Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  private static Optional<Instant> nextTick(HideAndSeek state, TimeLimit limit) {
    return Optional.of(HideAndSeekRules.tickAfter(limit.start(), state.tick() + 1))
        .filter(next -> next.isBefore(limit.end()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(HideAndSeek state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (HalfResult result : state.results()) {
      result.points().forEach((team, more) -> points.merge(team, more, Integer::sum));
    }
    return Optional.of(points);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(HideAndSeek state, Nickname bot, BotLevel level) {
    return HideAndSeekBot.move(state, bot, level);
  }
}
