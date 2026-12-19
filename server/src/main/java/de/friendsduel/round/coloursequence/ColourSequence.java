package de.friendsduel.round.coloursequence;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The state of a colour sequence round.
 *
 * @param sequence the whole sequence, as long as the longest pass; never in a view
 * @param runs how far every player of the round is, by nickname
 */
record ColourSequence(
    ColourSequenceSettings settings,
    List<Pad> sequence,
    Map<Team, List<Nickname>> teams,
    Map<String, PlayerRun> runs,
    ColourSequencePhase phase) {

  ColourSequence in(ColourSequencePhase next) {
    return new ColourSequence(settings, sequence, teams, runs, next);
  }

  ColourSequence withRuns(Map<String, PlayerRun> next) {
    return new ColourSequence(settings, sequence, teams, Map.copyOf(next), phase);
  }

  ColourSequence withRun(String player, PlayerRun run) {
    Map<String, PlayerRun> all = new HashMap<>(runs);
    all.put(player, run);
    return withRuns(all);
  }

  /** The players of the round, red first, in the order of the round. */
  Map<String, Team> teamOf() {
    Map<String, Team> all = new LinkedHashMap<>();
    for (Team team : Team.values()) {
      teams.getOrDefault(team, List.of()).forEach(player -> all.put(player.value(), team));
    }
    return all;
  }

  /** Every player still in has repeated the pass. */
  boolean everyoneFinished() {
    return runs.values().stream().filter(PlayerRun::in).allMatch(PlayerRun::done);
  }
}
