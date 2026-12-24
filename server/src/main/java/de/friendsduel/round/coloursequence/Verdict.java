package de.friendsduel.round.coloursequence;

import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** After a pass: whether the round goes on, and who wins if not. */
final class Verdict {

  private Verdict() {}

  /**
   * @param teamOf the team of every player of the round
   * @return the winners, empty while the round goes on; both teams for a tie; neither team when
   *     nobody played the pass
   */
  static Optional<List<Team>> after(
      Map<String, PlayerRun> runs, Map<String, Team> teamOf, int length, int maxLength) {
    List<Team> stillIn =
        Arrays.stream(Team.values())
            .filter(team ->
                runs.entrySet().stream()
                    .anyMatch(e -> teamOf.get(e.getKey()) == team && e.getValue().in()))
            .toList();
    if (stillIn.size() == 2) {
      return length >= maxLength ? Optional.of(stillIn) : Optional.empty();
    }
    if (stillIn.size() == 1) {
      return Optional.of(stillIn);
    }
    int best = -1;
    List<Team> leaders = List.of();
    for (Team team : Team.values()) {
      int most =
          runs.entrySet().stream()
              .filter(e -> teamOf.get(e.getKey()) == team)
              .map(Map.Entry::getValue)
              .filter(run -> !run.removed() && Integer.valueOf(length).equals(run.outAt()))
              .mapToInt(PlayerRun::taps)
              .max()
              .orElse(-1);
      if (most > best) {
        best = most;
        leaders = List.of(team);
      } else if (most == best && most >= 0) {
        leaders = List.of(Team.RED, Team.BLUE);
      }
    }
    return Optional.of(best < 0 ? List.of() : leaders);
  }
}
