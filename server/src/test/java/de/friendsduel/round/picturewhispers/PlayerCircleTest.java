package de.friendsduel.round.picturewhispers;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class PlayerCircleTest {

  private static List<Nickname> players(Team team, int count) {
    return IntStream.rangeClosed(1, count)
        .mapToObj(number -> new Nickname(team + " " + number))
        .toList();
  }

  private static String teamsInCircle(int red, int blue) {
    return PlayerCircle.of(
            Map.of(Team.RED, players(Team.RED, red), Team.BLUE, players(Team.BLUE, blue)), 7)
        .stream()
        .map(player -> player.value().substring(0, 1))
        .reduce("", String::concat);
  }

  @Test
  void teamsOfTheSameSizeAlternate() {
    assertThat(teamsInCircle(3, 3)).isEqualTo("RBRBRB");
  }

  @Test
  void theSmallerTeamIsSpreadEvenlyBetweenTheLargerOne() {
    assertThat(teamsInCircle(4, 2)).isEqualTo("RBRRBR");
    assertThat(teamsInCircle(2, 3)).isEqualTo("BRBRB");
    assertThat(teamsInCircle(4, 0)).isEqualTo("RRRR");
  }

  @Test
  void theSeedAloneShufflesThePlayersOfATeam() {
    Map<Team, List<Nickname>> teams = Map.of(Team.RED, players(Team.RED, 6));

    assertThat(PlayerCircle.of(teams, 7)).isEqualTo(PlayerCircle.of(teams, 7));
    assertThat(PlayerCircle.of(teams, 7))
        .isNotEqualTo(PlayerCircle.of(teams, 8))
        .containsExactlyInAnyOrderElementsOf(teams.get(Team.RED));
  }
}
