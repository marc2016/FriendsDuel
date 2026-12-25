package de.friendsduel.round.towerdefense;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.towerdefense.TowerDefenseEffect.TowerDefenseBreakthrough;
import de.friendsduel.round.towerdefense.TowerDefenseEffect.TowerDefenseFinalWhistle;
import de.friendsduel.round.towerdefense.TowerDefensePhase.FinalWhistle;
import de.friendsduel.round.towerdefense.TowerDefensePhase.Over;
import de.friendsduel.round.towerdefense.TowerDefensePhase.Playing;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * Tower defense: every team builds a maze of cannons and barriers on its field and sends monsters
 * onto the field of the other team, in real time with one tick a second. The team with more
 * breakthroughs gets the points.
 */
@Component
class TowerDefenseRoundType implements RoundType<TowerDefenseSettings, TowerDefense> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Jedes Team verteidigt sein Feld: Türme bauen, Angreifer zum Gegner schicken. Wer am Schlusspfiff die wenigsten Durchbrüche kassiert hat, gewinnt die Runde.",
          List.of(
              "Jedes Team baut aus seiner Teamkasse Türme und Barrieren in sein Feld.",
              "Mit derselben Kasse schickt ihr Monster ins Feld des anderen Teams.",
              "Wer am Schluss die wenigsten Durchbrüche hat, gewinnt die Runde."),
          Lineup.EVERYONE,
          10);

  @Override
  public String id() {
    return "towerDefense";
  }

  @Override
  public GameLevel level() {
    return GameLevel.EXPERT;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(TowerDefense state, Nickname bot, BotLevel level) {
    return TowerDefenseBot.moveOf(state, bot, level);
  }

  @Override
  public String name() {
    return "Turmverteidigung";
  }

  @Override
  public TowerDefenseSettings defaultSettings() {
    return new TowerDefenseSettings(180, TowerDefenseSettings.TEAM_FIELDS, 20);
  }

  @Override
  public Class<TowerDefenseSettings> settingsType() {
    return TowerDefenseSettings.class;
  }

  @Override
  public Class<TowerDefense> stateType() {
    return TowerDefense.class;
  }

  @Override
  public TowerDefense start(TowerDefenseSettings settings, RoundStart start) {
    Map<Team, List<Nickname>> teams =
        Map.of(
            Team.RED, List.copyOf(start.teams().getOrDefault(Team.RED, List.of())),
            Team.BLUE, List.copyOf(start.teams().getOrDefault(Team.BLUE, List.of())));
    Instant at = start.at();
    return new TowerDefense(
        settings,
        teams,
        coloursFor(teams, start.seed()),
        Set.of(),
        TowerDefense.startFields(settings, teams),
        Map.of(Team.RED, 0, Team.BLUE, 0),
        1,
        at.plus(TowerDefenseRules.TICK),
        new Playing(new TimeLimit(at, at.plusSeconds(settings.seconds()))),
        List.of());
  }

  private static List<PlayerColour> coloursFor(Map<Team, List<Nickname>> teams, long seed) {
    List<String> colours = new ArrayList<>(TowerDefenseRules.MONSTER_COLOURS);
    Collections.shuffle(colours, new Random(seed));
    List<Nickname> players =
        Stream.of(Team.RED, Team.BLUE).flatMap(team -> teams.get(team).stream()).toList();
    return IntStream.range(0, players.size())
        .mapToObj(
            index -> new PlayerColour(players.get(index), colours.get(index % colours.size())))
        .toList();
  }

  @Override
  public RoundStep<TowerDefense> handle(TowerDefense state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted
          when acted.action() == RoundAction.SUGGEST && state.phase() instanceof Playing ->
          RoundStep.withoutEffects(state.made(acted.player(), Move.of(acted.input()), acted.at()));
      case WakeUp wakeUp when state.phase() instanceof Playing -> ticked(state);
      case TimeUp timeUp when state.phase() instanceof Playing -> finalWhistle(state, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof FinalWhistle whistle ->
          RoundStep.withoutEffects(state.in(new Over(whistle.winners())));
      case PlayerLeft left when !(state.phase() instanceof Over) ->
          RoundStep.withoutEffects(state.without(left.player()));
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<TowerDefense> ticked(TowerDefense state) {
    TowerDefense.Ticked ticked = state.ticked();
    List<RoundEffect> effects =
        ticked.breakthroughs().stream()
            .map(through ->
                (RoundEffect)
                    new ForEveryone(
                        new TowerDefenseBreakthrough(
                            through.field(),
                            through.sender().value(),
                            through.team(),
                            through.team() == Team.RED ? Team.BLUE : Team.RED)))
            .toList();
    return new RoundStep<>(ticked.state(), effects);
  }

  private static RoundStep<TowerDefense> finalWhistle(TowerDefense state, Instant at) {
    List<Team> winners = state.winners();
    return new RoundStep<>(
        state.in(
            new FinalWhistle(new TimeLimit(at, at.plus(TowerDefenseRules.FINAL_WHISTLE)), winners)),
        List.of(new ForEveryone(new TowerDefenseFinalWhistle(winners, state.breakthroughs()))));
  }

  @Override
  public boolean allows(TowerDefense state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && state.phase() instanceof Playing
        && state.participates(player);
  }

  @Override
  public void checkInput(
      TowerDefense state, Nickname player, RoundAction action, RoundInput input) {
    if (action == RoundAction.SUGGEST) {
      state.check(player, Move.of(input));
    }
  }

  @Override
  public TowerDefenseView viewFor(TowerDefense state, Viewer viewer) {
    return TowerDefenseView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(TowerDefense state) {
    return switch (state.phase()) {
      case Playing playing -> Optional.of(playing.timeLimit());
      case FinalWhistle whistle -> Optional.of(whistle.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(TowerDefense state) {
    return state.phase() instanceof Playing playing
            && !state.nextTick().isAfter(playing.timeLimit().end())
        ? Optional.of(state.nextTick())
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(TowerDefense state) {
    if (!(state.phase() instanceof Over over)) {
      return Optional.empty();
    }
    int points = state.settings().points();
    return Optional.of(
        Map.copyOf(
            over.winners().stream()
                .collect(java.util.stream.Collectors.toMap(team -> team, team -> points))));
  }
}
