package de.friendsduel.round.taprace;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.taprace.TapRacePhase.Countdown;
import de.friendsduel.round.taprace.TapRacePhase.FinalResult;
import de.friendsduel.round.taprace.TapRacePhase.HeatResult;
import de.friendsduel.round.taprace.TapRacePhase.Over;
import de.friendsduel.round.taprace.TapRacePhase.Running;
import java.util.ArrayList;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What everyone sees of a tap race; nothing is hidden.
 *
 * @param phase {@code countdown}, {@code running}, {@code heatResult}, {@code finalResult} or
 *     {@code over}
 * @param mode {@code solo} or {@code relay}
 * @param countdown the number shown in the countdown, else empty
 * @param legLength the length of a relay leg, the whole distance alone
 * @param places the places of the heat once it is over
 * @param heatWinners in the relay: the teams that won this heat once it is over
 * @param standings race points of every player alone, heats won per team in the relay
 * @param winners the teams that win the round, from the final result on
 * @param me the viewer's own nickname, empty on a main screen
 * @param myTeam the viewer's own team, empty on a main screen
 */
public record TapRaceView(
    String phase,
    String mode,
    int heat,
    int heats,
    @Nullable Integer countdown,
    int distance,
    int legLength,
    List<TapRaceLane> lanes,
    List<TapRacePlace> places,
    List<Team> heatWinners,
    List<TapRaceStanding> standings,
    List<Team> winners,
    @Nullable String me,
    @Nullable Team myTeam) {

  /**
   * @param owner a nickname alone, the team's id in the relay
   * @param place the place by taps during the race, the final place once finished
   * @param runner who runs now, empty once finished or without anyone left
   * @param nextRunner who takes over at the next change in the relay
   * @param legEnds where the legs of the relay end, the finish last
   */
  public record TapRaceLane(
      String owner,
      Team team,
      int taps,
      int place,
      boolean finished,
      @Nullable String runner,
      @Nullable String nextRunner,
      List<Integer> legEnds) {}

  public record TapRacePlace(String owner, Team team, int place, int taps, int racePoints) {}

  /**
   * @param owner a nickname alone, the team's id in the relay
   * @param points race points alone, heats won in the relay
   */
  public record TapRaceStanding(String owner, Team team, int points) {}

  static TapRaceView of(TapRace state, Viewer viewer) {
    TapRacePhase phase = state.phase();
    List<Place> places =
        switch (phase) {
          case HeatResult result -> result.places();
          default -> List.of();
        };
    List<Team> heatWinners = phase instanceof HeatResult result ? result.winners() : List.of();
    List<Team> winners =
        switch (phase) {
          case FinalResult result -> result.winners();
          case Over over -> over.winners();
          default -> List.of();
        };
    return new TapRaceView(
        nameOf(phase),
        state.settings().mode(),
        state.heat(),
        state.settings().heats(),
        phase instanceof Countdown countdown ? countdown.shown() : null,
        TapRaceRules.DISTANCE,
        state.lanes().isEmpty() ? TapRaceRules.DISTANCE : state.lanes().getFirst().legLength(),
        state.lanes().stream().map(lane -> laneView(state.lanes(), lane)).toList(),
        places.stream()
            .map(p -> new TapRacePlace(p.owner(), p.team(), p.place(), p.taps(), p.racePoints()))
            .toList(),
        heatWinners,
        standingsOf(state),
        winners,
        viewer instanceof Viewer.Player player ? player.nickname().value() : null,
        viewer instanceof Viewer.Player player ? player.team() : null);
  }

  private static String nameOf(TapRacePhase phase) {
    return switch (phase) {
      case Countdown countdown -> "countdown";
      case Running running -> "running";
      case HeatResult result -> "heatResult";
      case FinalResult result -> "finalResult";
      case Over over -> "over";
    };
  }

  private static TapRaceLane laneView(List<Lane> lanes, Lane lane) {
    List<Integer> legEnds = new ArrayList<>();
    for (int k = 1; k <= lane.legs(); k++) {
      legEnds.add(lane.legEnd(k));
    }
    return new TapRaceLane(
        lane.owner(),
        lane.team(),
        lane.taps(),
        Placing.currentPlaceOf(lanes, lane),
        lane.finished(),
        lane.runner().map(Nickname::value).orElse(null),
        lane.nextRunner().map(Nickname::value).orElse(null),
        legEnds);
  }

  private static List<TapRaceStanding> standingsOf(TapRace state) {
    List<TapRaceStanding> standings = new ArrayList<>();
    for (Team team : Team.values()) {
      if (state.settings().relay()) {
        standings.add(
            new TapRaceStanding(team.name(), team, state.heatsWon().getOrDefault(team, 0)));
      } else {
        for (Nickname player : state.playersOf(team)) {
          standings.add(
              new TapRaceStanding(
                  player.value(), team, state.racePoints().getOrDefault(player.value(), 0)));
        }
      }
    }
    return standings;
  }
}
