package de.friendsduel.round.majoritygame;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

final class MajorityScoring {

  private static final int SMALLEST_MAJORITY = 2;

  private MajorityScoring() {}

  static QuestionScore scored(
      List<AnswerGroup> groups, Map<Team, List<Nickname>> participants, int points) {
    int largest = groups.stream().mapToInt(group -> group.members().size()).max().orElse(0);
    List<AnswerGroup> majority =
        largest < SMALLEST_MAJORITY
            ? List.of()
            : groups.stream().filter(group -> group.members().size() == largest).toList();
    Set<Nickname> inMajority =
        majority.stream()
            .flatMap(group -> group.members().stream())
            .map(PlayerAnswer::player)
            .collect(Collectors.toSet());
    Map<Team, Integer> pointsByTeam = new EnumMap<>(Team.class);
    participants.forEach((team, players) -> {
      int scoring = (int) players.stream().filter(inMajority::contains).count();
      pointsByTeam.put(team, shareRoundedHalfUp(points, scoring, players.size()));
    });
    return new QuestionScore(
        majority.stream().map(AnswerGroup::number).toList(), Map.copyOf(pointsByTeam));
  }

  private static int shareRoundedHalfUp(int points, int part, int whole) {
    return whole == 0 ? 0 : (2 * points * part + whole) / (2 * whole);
  }
}
